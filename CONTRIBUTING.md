# Contributing

[English](CONTRIBUTING.md) | [한국어](CONTRIBUTING.ko.md) | [日本語](CONTRIBUTING.ja.md) | [简体中文](CONTRIBUTING.zh-CN.md) | [Русский](CONTRIBUTING.ru.md)

[← Overview](README.md)

Use Node.js 22.12+ or 24. From the repository root:

~~~sh
npm ci
npx playwright install chromium
npm run check
npm test
~~~

Set `GGD_SOFTWARE=1` for functional tests without a suitable GPU. Software results cannot substantiate hardware performance. The [read-only workflow](.github/workflows/test.yml) can be called or run manually.

- **Adapters:** include isolated source detection, a small deterministic fixture, a negative test and the actual support boundary. Bind only render switches. Preserve game state and user edits. See [integration](docs/integration.md).
- **Techniques:** add a decision card and index entry with a primary reference. Describe costs, fallback, interactions and verification. Update the [technique index](docs/techniques.md) and expected counts for intentional additions.
- **Visual changes:** supply the scene, seed, inputs, viewport, DPR, device, timing method and matched evidence. Check every asset for rights and privacy. Do not commit local reports, captures of user games, credentials or build output.
- **Documentation:** keep English (`.md`), Korean (`.ko.md`), Japanese (`.ja.md`), Simplified Chinese (`.zh-CN.md`) and Russian (`.ru.md`) in sync. Link to the same language and preserve commands, identifiers and measurements. List new files in [the source manifest](tools/release-files.json).

Contributions are provided under [MIT](LICENSE).
