import { serve, games } from './serve.mjs';
import { chromium } from 'playwright';
import fs from 'node:fs';
const srv = await serve(),
  b = await chromium.launch({ channel: 'chromium' });
fs.mkdirSync('.runs', { recursive: true });
try {
  for (const g of games) {
    const p = await b.newPage({ viewport: { width: 960, height: 540 } });
    p.on('pageerror', (e) => console.warn(g, e.message.slice(0, 160)));
    p.on('console', (m) => {
      if (['warning', 'error'].includes(m.type())) console.warn(g, m.text().slice(0, 190));
    });
    await p.goto(srv.url + '/' + g + '/');
    try {
      await p.waitForFunction(() => !!window.__GGD, null, { timeout: 3000 });
      console.log(
        g,
        await p.evaluate(() => {
          const a = window.__GGD;
          a.controlled = true;
          return a.seek(65);
        }),
      );
      await p.screenshot({ path: '.runs/' + g + '.png' });
    } catch (e) {
      console.warn(g, e.message.slice(0, 150));
    }
    await p.close();
  }
} finally {
  await b.close();
  srv.close();
}
