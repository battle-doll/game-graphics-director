# Distribution: standalone Agent Skill

[English](publishing.md) | [한국어](publishing.ko.md) | [日本語](publishing.ja.md) | [简体中文](publishing.zh-CN.md) | [Русский](publishing.ru.md)

[← Overview](../README.md)

This release targets a public source repository and an installable **skill** archive. It does not publish a marketplace plugin, provision an account, ask for credentials or run a remote service. The repository owner is battle-doll. This is not an official directory listing.

The [playable Night Run demo](https://battle-doll.github.io/game-graphics-director/) is a separate static GitHub Pages site. After `npm ci`, run `node tools/pages.mjs` from the repository root to build into a new `dist/pages` directory. To choose a different new directory, pass it as the last argument. Only the generated files (including `.nojekyll`) belong at the root of the `gh-pages` branch. The build does not publish, start a public server or include local presets.

1. Review the [Agent Skills specification](https://agentskills.io/specification) and [Codex skills documentation](https://developers.openai.com/codex/skills/). Keep the folder name and front matter aligned. Keep instructions short, references relative and the optional Codex metadata in agents/openai.yaml.
2. Run npm ci, npx playwright install chromium, npm test and npm run check. For a local Codex CLI use npm run discovery with a disposable home. Use skills-ref validate skills/game-graphics-director separately when available. Inspect [the evidence](benchmarks.md). A successful linter is not a quality judgment.
3. Run npm run package and inspect both ZIPs and SHA256SUMS. The skill archive contains a single game-graphics-director directory. The source archive also includes the examples, docs and tests. No runtime cache, raw capture folder, private keys, publisher registration or plugin manifest is needed.
4. Before releasing, inspect the actual staged paths, license notices, screenshots and metadata. Test installation from the archive in an empty project. For a GitHub release of the installable skill, use the matching reviewed commit and include the skill ZIP and checksum. The packaging tool neither pushes nor creates a release.

For comparison only: [plugin development](https://developers.openai.com/plugins/build/plugins), [local execution](https://developers.openai.com/plugins/deploy/desktop-only) and [submission](https://developers.openai.com/plugins/deploy/submission) describe a separate distribution route. Local-executor requirements for a directory listing are not an installation step for this skill. No submission package is generated here.
