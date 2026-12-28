# Game Graphics Director

[English](README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Русский](README.ru.md)

**一款独立的智能体技能，在改善游戏画面的同时实测渲染开销。** 它让编程智能体用同一段回放对比修改前后的画面，排除影响玩法或超出每帧时间预算的方案。所有分析均在本地运行，无需付费服务或 API 密钥。

[安装](#安装) · [操作与本地运行](#试玩演示) · [基准测试](docs/benchmarks.zh-CN.md) · [MIT](LICENSE)

[**🎮 立即试玩 Night Run / 09**](https://battle-doll.github.io/game-graphics-director/) · [▶ 观看 16 秒 PV](https://github.com/user-attachments/assets/3ef450d5-372e-4438-9d49-63d08c4abfd9) · [下载 MP4 · 18.9 MB](https://github.com/battle-doll/game-graphics-director/releases/download/night-run-09-pv/Night-Run-PV-16s.mp4)

https://github.com/user-attachments/assets/3ef450d5-372e-4438-9d49-63d08c4abfd9

这是用游戏回放和单独混制的音效制作的 720p、60 fps 视频。

<details>
<summary>展开引擎截图 · 点击图片可打开视频</summary>

[![Night Run / 09 引擎实景：雨夜的城市高架路](docs/media/night-run.jpg)](https://github.com/battle-doll/game-graphics-director/releases/tag/night-run-09-pv)

</details>

## 安装

在装有 Node.js 22.12 及以上版本或 24 的环境中执行：

~~~sh
git clone https://github.com/battle-doll/game-graphics-director.git
cd game-graphics-director
node tools/install.mjs
~~~

默认将技能和许可证安装到主目录下的 `.agents/skills/game-graphics-director`。如果只在某个已有项目中使用，请把最后一条命令换成 `node tools/install.mjs ../my-game`。只需选择一个位置，安装程序不会覆盖已有副本。也可以手动复制[技能文件夹](skills/game-graphics-director)和 [LICENSE](LICENSE)。卸载时，请先备份自己的改动，然后只删除安装的技能文件夹。

在游戏项目中打开新会话，任选一条试试：

~~~text
$game-graphics-director 以 60 FPS 为目标检查画面，保持操作和碰撞判定不变。
$game-graphics-director 改善灯光、湿路面和车身反射，确保看得清下一个弯道。
$game-graphics-director 降低移动端的渲染开销，并展示实测数据。
~~~

直接写出技能名最可靠。是否自动选用技能由宿主决定。本地路由测试只覆盖英语和韩语示例，不代表真实模型的选择。静态分析只需 Node。如需在浏览器中对比，请在**已安装的技能目录**中安装 Playwright、Chromium 和 pngjs：

~~~sh
npm ci --ignore-scripts --prefix scripts
node scripts/node_modules/playwright/cli.js install chromium
~~~

## 试玩演示

[**在浏览器中立即试玩**](https://battle-doll.github.io/game-graphics-director/) · 无需安装或登录，使用支持 WebGL2 的浏览器即可。用方向键或 WASD 驾驶，长按**空格键**加速。触屏设备使用 **Gas**、**Boost** 和左右按钮，冲线后点 **Restart** 重新开始。

### 在本机运行

在**克隆下来的仓库根目录**中执行：

~~~sh
npm ci
npx playwright install chromium
npm start
~~~

以下链接指向本机服务器，启动后才能打开。在支持 WebGL2 的浏览器中打开 [Night Run / 09](http://127.0.0.1:4173/storm-demo/)，用方向键或 WASD 驾驶。**按住空格键至少 3.1 秒**，尾翼向两侧展开，双涡轮开始旋转，红色点火逐渐切换成蓝色加力。首次操作后开始播放音效。**B** 切换原版和增强版，**☰** 调整效果与画质，**P** 暂停，**R** 重置。

如需离线运行，请执行 `node tools/offline.mjs`，再打开 `dist/Night-Run-09.html`。分享时请发送[公开试玩链接](https://battle-doll.github.io/game-graphics-director/)或 HTML 文件本身，而非本机地址。

![尾翼展开、双涡轮旋转，火焰由红转蓝](docs/media/deployment.jpg)

|场景|操作或用途|
|---|---|
|[Frost Sprint](http://127.0.0.1:4173/threejs-demo/)|用方向键驾驶，在雪山赛道上做回归测试|
|[Phaser 动作游戏](http://127.0.0.1:4173/phaser-demo/)|左右移动，↑ 跳跃，空格键攻击|
|[R3F](http://127.0.0.1:4173/r3f/) · [WebGL2](http://127.0.0.1:4173/webgl2/) · [Canvas](http://127.0.0.1:4173/canvas/)|用于验证渲染的小型场景，并非完整游戏|

**左侧为原版，右侧为增强版。** 转向、车速和镜头相同，变化的是路面反射、光照、接触阴影、景深层次、水雾和镜头效果。[加速对比](docs/media/boost.png) · [局部放大](docs/media/detail.png)

![同一辆车进入左弯时的两种画质设置对比](docs/media/comparison.png)

## 检查与测量

工具不会自行启动未知游戏。保持演示服务器运行，在仓库根目录另开一个终端。每次运行都要指定新的输出目录。

~~~sh
npm run ggd -- analyze --project examples/storm-demo
npm run ggd -- technique --name "Planar Reflection"
npm run ggd -- run --mode audit --project examples/storm-demo --out .runs/audit
npm run ggd -- run --mode enhance --base --project examples/storm-demo --url http://127.0.0.1:4173/storm-demo/ --out .runs/night --frames 240 --warmup 45
~~~

打开输出目录中的 `report.html`、`report.md` 或 `report.json`。即使技术检查通过，在查看实际画面之前，视觉质量仍为 **NOT TESTED**。请参阅[评审、应用和回滚](docs/review.zh-CN.md)。CLI 只会新建一个经过验证的预设，不会覆盖游戏代码。

|模式|用途|
|---|---|
|`audit` · `benchmark`|只做检查或同条件对比，不应用更改|
|`enhance` · `cinematic`|在预算内改善画质；cinematic 从 Ultra 开始|
|`optimize` · `mobile`|降低开销。模拟手机视口不能代替真机验证|
|`stylize` · `auto`|选择游戏提供的风格，或按实测预算自动选择|

接入其他游戏时先扫描源码。要做可控对比，请在可信的测试版本中接入[回放桥接器](docs/integration.zh-CN.md)。[86 张技术卡片](docs/techniques.zh-CN.md)用于辅助选择，不代表内置了 86 种特效。

## 验证与扩展

- [基准测试](docs/benchmarks.zh-CN.md) · [支持的引擎](docs/supported-engines.zh-CN.md) · [其他引擎](docs/other-engines.zh-CN.md) · [测量方法](docs/methodology.zh-CN.md)
- [架构](docs/architecture.zh-CN.md) · [素材和许可](docs/assets.zh-CN.md) · [安全](docs/security.zh-CN.md) · [分发](docs/publishing.zh-CN.md)
- [贡献指南](CONTRIBUTING.zh-CN.md) · [更新日志](CHANGELOG.zh-CN.md) · [智能体指令（英文）](skills/game-graphics-director/SKILL.md)

`npm test` 运行集成测试，`npm run check` 在分发前检查，`npm run proof -- .runs/proof` 进行测量，`npm run package` 生成技能和源码 ZIP。可选的 `npm run discovery` 使用已安装的 Codex CLI 和临时回环端点检查技能发现过程，不进行模型推理。如果可执行文件不在默认位置，请设置 `GGD_CODEX_BIN`。
