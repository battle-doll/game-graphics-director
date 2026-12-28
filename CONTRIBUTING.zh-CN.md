# 贡献指南

[English](CONTRIBUTING.md) | [한국어](CONTRIBUTING.ko.md) | [日本語](CONTRIBUTING.ja.md) | [简体中文](CONTRIBUTING.zh-CN.md) | [Русский](CONTRIBUTING.ru.md)

[← 返回首页](README.zh-CN.md)

使用 Node.js 22.12 及以上版本或 24。在仓库根目录执行：

~~~sh
npm ci
npx playwright install chromium
npm run check
npm test
~~~

没有合适的 GPU 时，可设置 `GGD_SOFTWARE=1` 做功能测试。软件渲染结果不能证明真实硬件的性能。[只读工作流](.github/workflows/test.yml)既可由其他工作流调用，也可手动运行。

- **适配器：** 提供独立的源码检测逻辑、可确定重放的小型测试场景、失败用例和实际支持范围。仅绑定渲染开关，保留游戏状态和用户的改动。参阅[接入指南](docs/integration.zh-CN.md)。
- **技术：** 新增决策卡片和索引条目，引用一手资料，说明开销、降级方案、与其他效果的相互作用及验证方法。同步更新[技术索引](docs/techniques.zh-CN.md)和校验程序中的预期数量。
- **画面改动：** 提供场景、随机种子、输入、视口、DPR、设备、计时方法以及同条件对比资料。检查每个素材的使用权和隐私风险。不要提交本地报告、用户游戏截图、凭据或构建产物。
- **文档：** 同步维护英语（`.md`）、韩语（`.ko.md`）、日语（`.ja.md`）、简体中文（`.zh-CN.md`）和俄语（`.ru.md`）版本。链接到同语言页面，保持命令、标识符和测量数值一致。将新增文件列入[源码清单](tools/release-files.json)。

所有贡献均采用 [MIT 许可证](LICENSE)。
