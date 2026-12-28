# 多段装箱机 · 加载动画 · Visual Coding SVG 与动画 · 困难

当压缩显示 100% 时，别急着关掉页面。此时总进度只有 70%，纸箱还开着。点启动，等上传全部完成才会封箱。也可以在压缩完成率输入 80 并确认，观察纸箱移到 60%，再重置到 32%。

![主画面](rubric/evidence/wide-edit.png)

## 启动与验证

解压后，在根目录用 `node reference/scripts/serve.mjs` 打开本机预览，访问打印的 HTTP 地址，按 Ctrl+C 停止。也可把整个 [静态目录](reference/dist/) 放在任意 HTTP 子路径。网页只取同源素材，请勿用文件协议双击打开。

发题时只发 [brief](brief/commission.md) 与 [inputs](inputs/README.md) 两个目录。参考实现、判分程序及其他材料留给评测方。所有内容为本题模拟项目，训练、评测与改写加工许可见 [SOURCES.md](SOURCES.md)。

完整复验从根目录执行 `node verify.mjs`。首次安装需要下载依赖和匹配的 Chromium，需要可写目录、回环端口和可运行 Chromium 的系统库。可在断网时先执行 `node offline.mjs` 核对发布文件与逻辑。完整脚本中，两项预期反例均应退出 1，整套成功退出 0。实测 macOS arm64、Node.js 22.22.3、npm 10.9.8、Playwright 1.66.0、Chromium 160.0.8195.19。

```sh
cd reference
npm ci
npx playwright install chromium
npm run build
npm test
npm run replay
npm run audit:files
npm run preview
```

|平台验收原文|结论和证据|
|---|---|
|1. 一道完整的「加载动画·Visual Coding SVG 与动画·困难」题：原始需求、输入素材、参考成品、rubric 四部分齐全，放一个目录/仓库。|是。[原始委托](brief/commission.md)、[输入素材](inputs/README.md)、[源码与构建](reference/README.md)、[判分表](rubric/README.md) 四部分同根。|
|2. 参考成品能在干净环境启动运行，与原始需求逐条对应，达可交付水准。|是。根目录运行 `node verify.mjs`。48 项双屏记录见 [连续复验](rubric/evidence/session.log) 和 [离线边界](rubric/evidence/offline.log)。|
|3. rubric 对视觉、功能、定量结果各有可判定（是/否）的达标条件。|是。[证据索引](rubric/index.md) 逐条记录。6 次独立重建全部通过。[故障注入](rubric/evidence/fault.log) 按预期返回 1。|
|4. 附素材来源与授权说明（覆盖训练并允许改写）。|是。[来源许可](SOURCES.md) 涵盖 AI 模型训练、评测、改写加工和必要再分发。[逐文件登记](rubric/registry.json) 与 [上游许可文本](licenses/) 随包可查。|
|5. 属指定场景与题型，不与其他单重复。|是。[选题比较](rubric/uniqueness.md) 对照输入、操作时机、渲染规则与输出。|

## 需求、操作与证据

|要求|输入与操作|实值及复查|
|---|---|---|
|1 初态与明细|[case.json](inputs/case.json) 取 x=24，选上传|100、24、0，加权得 32。[首帧](rubric/evidence/wide-start.png) · [明细](rubric/evidence/phone-select.png)|
|2 设备协同|[车间图](inputs/workshop.svg)，重放全过程|[扫描](rubric/evidence/wide-scan.png) · [压缩](rubric/evidence/wide-zip.png) · [上传](rubric/evidence/phone-upload.png) · [完成](rubric/evidence/phone-done.png)|
|3 暂停及恢复|压缩开始 105 ms 暂停 20 秒，再继续，随后单步、中断、重试|再过 155 ms 收到下一份。单步后 24，中断保持 24，重试 26。[中断](rubric/evidence/wide-fail.png) · [重试](rubric/evidence/wide-retry.png)|
|4 双屏减动|[桌面标注](inputs/desktop.svg) 与 [手机标注](inputs/phone.svg)|溢出、重叠及减动模式连续动画均为零。[两端原始记录](rubric/evidence/session.json)|
|5 编辑和复原|24→80→24，连续两次重置|原始值 32→60→32。[重置](rubric/evidence/wide-reset.png) · [六次独立重建](rubric/evidence/replay.json)|
|6 精度与报错|空串、负数、越界、三位小数、12.35|前四者不改变 32。12.35 在内部得 26.175。[拒绝空白](rubric/evidence/phone-empty.png) · [小数](rubric/evidence/phone-decimal.png)|
|7 连续改值|24、12.35、80 正向和反向各一轮|等候 25 秒后分别固定为 60 和 32。[正向](rubric/evidence/wide-forward.png) · [反向](rubric/evidence/wide-reverse.png)|

逐步检查的输入和预期另见 [判定表](rubric/README.md) 与 [完整实测索引](rubric/index.md)。
