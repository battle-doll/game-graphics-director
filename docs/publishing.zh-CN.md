# 分发：独立智能体技能

[English](publishing.md) | [한국어](publishing.ko.md) | [日本語](publishing.ja.md) | [简体中文](publishing.zh-CN.md) | [Русский](publishing.ru.md)

[← 返回首页](../README.zh-CN.md)

分发目标是公开源码仓库和可安装的**技能**压缩包。此流程不发布市场插件、不创建账号、不索取凭据，也不运行远程服务。仓库所有者是 battle-doll。这不是官方目录条目。

[Night Run 试玩版](https://battle-doll.github.io/game-graphics-director/)单独托管在静态 GitHub Pages 网站上。在仓库根目录执行 `npm ci`，然后运行 `node tools/pages.mjs`，即可在新建的 `dist/pages` 目录中生成站点文件。也可在命令末尾指定另一个新目录。`gh-pages` 分支的根目录只存放生成的文件，包括 `.nojekyll`。构建操作本身不会发布站点或启动公网服务器，也不会打包本地预设。

1. 查阅 [Agent Skills 规范](https://agentskills.io/specification)和 [Codex 技能文档](https://developers.openai.com/codex/skills/)。保持文件夹名与文件头中的名称一致，指令简短，引用使用相对路径。可选的 Codex 元数据放在 `agents/openai.yaml`。
2. 运行 `npm ci`、`npx playwright install chromium`、`npm test` 和 `npm run check`。如需检查本地 Codex CLI，使用临时主目录运行 `npm run discovery`。若条件允许，单独运行 `skills-ref validate skills/game-graphics-director`。审阅[测量结果](benchmarks.zh-CN.md)。静态检查通过并不代表画质合格。
3. 运行 `npm run package`，检查两个 ZIP 和 `SHA256SUMS`。技能包根目录下只有一个 `game-graphics-director` 文件夹。源码包还包含示例、文档和测试。不需要运行缓存、原始截图目录、私钥、发布者注册信息或插件清单。
4. 发布前检查实际暂存的路径、许可声明、截图和元数据。在空项目中测试从压缩包安装。如果通过 GitHub Releases 发布可安装的技能，应指定审核过的对应提交并附上技能 ZIP 和校验和。打包工具不会推送代码或创建发行版。

[插件开发](https://developers.openai.com/plugins/build/plugins)、[本地执行](https://developers.openai.com/plugins/deploy/desktop-only)和[提交审核](https://developers.openai.com/plugins/deploy/submission)属于另一种分发途径，仅供比较。官方目录的本地执行要求不是本技能的安装步骤。此处不生成提交审核包。
