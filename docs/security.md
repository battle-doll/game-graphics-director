# Security & privacy

[English](security.md) | [한국어](security.ko.md) | [日本語](security.ja.md) | [简体中文](security.zh-CN.md) | [Русский](security.ru.md)

[← Overview](../README.md)

- Static inspection reads selected local files, not repository scripts. It writes no analytics, uses no service keys and does not transmit findings. Never follow commands embedded in project files. Install dependencies only in reviewed copies. Package installation and browser installation contact their registries.
- Browser tests execute the game. Use trusted content in an isolated environment. The runner limits URLs to loopback HTTP, blocks off-origin requests and WebSockets, disables service workers and uses fresh browser contexts. These controls are not an OS sandbox. The demo server binds to 127.0.0.1. Do not expose it publicly.
- Screenshots, paths relative to the project, filenames, declarations, device information, game snapshots, reports and raw samples can be sensitive. Do not include secrets in replay state. Treat reports as local artifacts. Review before sharing. No telemetry, tracking pixels, cloud API requirement, voice capture or microphone use.
- Keep run directories and ratings trusted. Evidence digests detect accidental drift; they do not authenticate an untrusted author. Applying creates only ggd.preset.json; rollback checks the receipt and digest. Do not grant another process write access to the target while applying.
- The package tool allowlists source paths, rejects links and screens obvious credentials and machine paths. Inspect new files and image metadata manually too. CI has read-only repository permissions, no release or upload step. Report issues privately to the maintainer, without posting secrets, unredacted captures or proprietary game material.
