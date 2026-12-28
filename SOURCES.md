# 来源与使用许可

《多段装箱机》1.0.0 是按真实前端项目流程独立拟题、AI 辅助制作的模拟委托。场景、机构、输入数据和事件均为虚构。没有站外图源、真实账户、个人信息或生产数据。

## 原创部分

在交付方有权授权的范围内，授予本单客户、平台及其授权的使用者全球、永久、非独占、免版税的许可，其可以复制、展示、运行、翻译、改写、加工和合并本题原创需求、素材、数据、代码和参考成品。许可包括商业和非商业 AI 模型训练、微调、评测、数据集整理、衍生成果开发及其必要的再分发。公开展示不向其他浏览者授予额外权利。第三方工具与许可文本仍按其各自条款使用。

[逐文件登记表](rubric/registry.json) 以相对路径为键，列出作者或来源、生成方式、版本、用途、许可和 SHA-256。登记表本身由本题制作方以程序生成，版本 1.0.0，用于归档审计，遵循上述原创许可，不自嵌摘要。

|位置|来源和用途|
|---|---|
|brief、inputs/README.md、case.json、两张布局图|原始场景、数据结构、字段范围与界面标注均为自拟。|
|inputs/workshop.svg|原创矢量图。使用基本几何、颜色和变换构造分层车间、压头、纸堆、轨道、扫描线、箭头与封条。|
|reference/src 与 dist|原创网页代码。发布文件从本题源文件和输入复制。由系统提供字体，不附带字体文件。|
|reference/package.json、锁文件、.npmrc、scripts|沿用制作方的工程配置与本机服务、校验工具，按当前输入配置调整。|
|rubric、offline.mjs、verify.mjs、README.md、ACCEPTANCE.md|本题独立判据及复算。通用浏览器调度和许可审计使用制作方维护脚本。截图与日志来自 Chromium 实机运行。|

## 测试依赖

网页无第三方运行库。下列包仅在开发或测试时通过 npm 安装。完整性与下载源见 [锁文件](reference/package-lock.json)。未将 node_modules、Chromium、操作系统、Node.js 或 npm 二进制收入交付物。

|包|版本与许可|用途|
|---|---|---|
|[playwright](https://registry.npmjs.org/playwright/-/playwright-1.66.0.tgz)|1.66.0 · [Apache-2.0](licenses/playwright/LICENSE) · [NOTICE](licenses/playwright/NOTICE)|驱动浏览器、模拟时钟|
|[playwright-core](https://registry.npmjs.org/playwright-core/-/playwright-core-1.66.0.tgz)|1.66.0 · [Apache-2.0](licenses/playwright-core/LICENSE) · [NOTICE](licenses/playwright-core/NOTICE)|浏览器协议与安装|
|[pngjs](https://registry.npmjs.org/pngjs/-/pngjs-7.0.0.tgz)|7.0.0 · [MIT](licenses/pngjs/LICENSE)|读取 PNG 进行画面复核|

[licenses](licenses/) 保存上述包中 13 份许可、声明和随附组件通知。安装依赖后执行 `npm run audit:files` 可将每份文本与本机安装原件逐字节比较，并检查归档登记和全部实测证据。
