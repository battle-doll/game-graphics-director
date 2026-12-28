import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { sample, summarize } from './benchmark.mjs';
import { inspect } from './compare-visuals.mjs';
export function localURL(s) {
  const u = new URL(s);
  if (
    !['localhost', '127.0.0.1', '[::1]'].includes(u.hostname) ||
    u.protocol !== 'http:' ||
    u.username ||
    u.password
  )
    throw Error('Provide a trusted loopback HTTP game URL');
  return u;
}
export function gpuKind(renderer, status) {
  if (/swiftshader|llvmpipe|software|warp\b|lavapipe|softpipe/i.test(renderer + ' ' + status))
    return 'software';
  return /^enabled/.test(status) &&
    /nvidia|radeon|apple m[0-9]|intel|adreno|geforce|amd |mali/i.test(renderer)
    ? 'hardware'
    : 'unknown';
}
export async function launch(options) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({
    channel: options.software ? undefined : 'chromium',
    args: options.software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [],
  });
  try {
    const cdp = await browser.newBrowserCDPSession();
    const { gpu } = await cdp.send('SystemInfo.getInfo');
    const renderer = gpu.auxAttributes.glRenderer || 'unknown',
      webgl = gpu.featureStatus.webgl;
    return {
      browser,
      env: {
        browser: browser.version(),
        os: os.platform() + ' ' + os.arch(),
        renderer,
        webgl,
        acceleration: gpuKind(renderer, webgl),
        viewport: [options.width, options.height],
        dpr: options.dpr,
        viewportOnly: options.mobile,
        realMobile: false,
        frames: options.frames,
        warmup: options.warmup,
      },
    };
  } catch (e) {
    await browser.close();
    throw e;
  }
}
export async function capture(browser, url, o, folder, config = null) {
  const u = localURL(url),
    errors = new Set();
  const ctx = await browser.newContext({
    viewport: { width: o.width, height: o.height },
    deviceScaleFactor: o.dpr,
    serviceWorkers: 'block',
    acceptDownloads: false,
    timezoneId: 'UTC',
    locale: 'en-US',
  });
  const page = await ctx.newPage();
  try {
    await ctx.route('**/*', (r) => {
      const v = new URL(r.request().url());
      if (v.origin === u.origin || ['data:', 'blob:'].includes(v.protocol)) return r.continue();
      errors.add('Off-origin request blocked');
      return r.abort();
    });
    await ctx.routeWebSocket('**/*', (ws) => ws.close());
    page.on('pageerror', () => errors.add('Page exception'));
    page.on('console', (m) => {
      if (
        m.type() === 'error' ||
        /SHADER ERROR|compile error|INVALID_OPERATION|texture.*missing/i.test(m.text())
      )
        errors.add(/shader/i.test(m.text()) ? 'Shader error' : 'Console error');
    });
    page.on('response', (r) => {
      if (r.status() >= 400) errors.add('HTTP ' + r.status());
    });
    await page.addInitScript(() => {
      // Wall time of synchronous API calls; async driver completion is not observable here.
      const result = (window.__ggdCompileObservation = { calls: 0, peakSyncMs: 0, totalSyncMs: 0 });
      for (const api of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
        if (!api) continue;
        for (const key of ['compileShader', 'linkProgram']) {
          const original = api.prototype[key];
          api.prototype[key] = function (...args) {
            const t = performance.now();
            const value = original.apply(this, args),
              ms = performance.now() - t;
            result.calls++;
            result.peakSyncMs = Math.max(result.peakSyncMs, ms);
            result.totalSyncMs += ms;
            return value;
          };
        }
      }
    });
    await page.goto(u.href, { waitUntil: 'load', timeout: 25000 });
    await page.waitForFunction(() => !!window.__GGD, null, { timeout: o.wait }).catch(() => {});
    const info = await page.evaluate(async (preset) => {
      const g = window.__GGD;
      if (!g) return { controlled: false, effects: [] };
      g.controlled = true;
      await g.configure(preset || g.current());
      const gl = g.gl,
        debug = gl?.getExtension('WEBGL_debug_renderer_info');
      return {
        controlled: true,
        engine: g.engine,
        shotTicks: g.shotTicks,
        effects: g.effects,
        styles: g.styles || [],
        config: g.current(),
        renderer: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null,
      };
    }, config);
    if (!info.controlled && config) throw Error('No replay bridge; no trial changes made');
    const shots = {};
    await page.evaluate(() => document.fonts.ready);
    const defaults = { static: 0, action: 37, motion: 65, adjacent: 66 };
    for (const [label, fallback] of Object.entries(defaults)) {
      const tick = info.shotTicks?.[label] ?? fallback;
      if (!Number.isInteger(tick) || tick < 0 || tick > 36000) throw Error('Invalid capture tick');
      const state = await page.evaluate(async (tick) => {
        const a = window.__GGD;
        if (!a) {
          await new Promise((ok) => setTimeout(ok, 150));
          return null;
        }
        return a.seek(tick);
      }, tick);
      if (
        info.controlled &&
        (!state || ['state', 'view', 'replay', 'clock', 'seed'].some((k) => state[k] == null))
      )
        errors.add('Incomplete replay snapshot');
      const data = await page.screenshot({
        animations: 'disabled',
        path: path.join(folder, label + '.png'),
        timeout: 10000,
      });
      const meta = inspect(data);
      if (meta.black) errors.add('Near-black ' + label);
      shots[label] = { tick: state ? tick : null, state, ...meta };
    }
    const raw = await page.evaluate(sample, { frames: o.frames, warmup: o.warmup });
    const metrics = summarize(raw);
    if (metrics.contextLost) errors.add('Context loss');
    if (metrics.resourceGrowth.length)
      errors.add('Investigate resource growth: ' + metrics.resourceGrowth.join(', '));
    fs.writeFileSync(path.join(folder, 'samples.json'), JSON.stringify(raw));
    return { info, shots, metrics, finalState: raw.last, errors: [...errors] };
  } finally {
    await ctx.close();
  }
}
