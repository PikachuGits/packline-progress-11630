# 操作、期望与实值记录

数值列为未舍入总进度（百分数）。切换双尺寸按行复核，完整结构化记录附原始字段、输入、期望、实测、截图路径和判定。

## 连续操作

[原始 JSON](evidence/session.json) · [执行日志](evidence/session.log)

|截图|操作|期望|实得|达标|
|---|---|---|---|---|
|[wide-start](evidence/wide-start.png)|初始进度|32|32|是|
|[wide-edit](evidence/wide-edit.png)|确认 80|60|60|是|
|[wide-select](evidence/wide-select.png)|查看上传权重|60|60|是|
|[wide-reset](evidence/wide-reset.png)|连续两次重置|32|32|是|
|[wide-empty](evidence/wide-empty.png)|拒绝输入 ""|32|32|是|
|[wide-negative](evidence/wide-negative.png)|拒绝输入 "-1"|32|32|是|
|[wide-precision](evidence/wide-precision.png)|拒绝输入 "1.001"|32|32|是|
|[wide-overflow](evidence/wide-overflow.png)|拒绝输入 "101"|32|32|是|
|[wide-zero](evidence/wide-zero.png)|压缩尚未开始|20|20|是|
|[wide-decimal](evidence/wide-decimal.png)|保留 12.35 输入精度|26.175|26.175|是|
|[wide-scan](evidence/wide-scan.png)|重放到 540 ms|6|6|是|
|[wide-scanLast](evidence/wide-scanLast.png)|校验末次回执前 1 ms|18|18|是|
|[wide-zip](evidence/wide-zip.png)|校验完成|20|20|是|
|[wide-pause](evidence/wide-pause.png)|暂停 20 秒|20|20|是|
|[wide-resume](evidence/wide-resume.png)|恢复后 154 ms|20|20|是|
|[wide-next](evidence/wide-next.png)|恢复后 155 ms|22|22|是|
|[wide-step](evidence/wide-step.png)|单步后暂停|24|24|是|
|[wide-fail](evidence/wide-fail.png)|距离回执 1 ms 时中断|24|24|是|
|[wide-retry](evidence/wide-retry.png)|重试一个完整间隔|26|26|是|
|[wide-forward](evidence/wide-forward.png)|快速改值 24→12.35→80|60|60|是|
|[wide-reverse](evidence/wide-reverse.png)|快速改值 80→12.35→24|32|32|是|
|[wide-upload](evidence/wide-upload.png)|仅压缩满值|70|70|是|
|[wide-almost](evidence/wide-almost.png)|重放 12299 ms|98.5|98.5|是|
|[wide-done](evidence/wide-done.png)|满值封箱，等候 25 秒|100|100|是|
|[phone-start](evidence/phone-start.png)|初始进度|32|32|是|
|[phone-edit](evidence/phone-edit.png)|确认 80|60|60|是|
|[phone-select](evidence/phone-select.png)|查看上传权重|60|60|是|
|[phone-reset](evidence/phone-reset.png)|连续两次重置|32|32|是|
|[phone-empty](evidence/phone-empty.png)|拒绝输入 ""|32|32|是|
|[phone-negative](evidence/phone-negative.png)|拒绝输入 "-1"|32|32|是|
|[phone-precision](evidence/phone-precision.png)|拒绝输入 "1.001"|32|32|是|
|[phone-overflow](evidence/phone-overflow.png)|拒绝输入 "101"|32|32|是|
|[phone-zero](evidence/phone-zero.png)|压缩尚未开始|20|20|是|
|[phone-decimal](evidence/phone-decimal.png)|保留 12.35 输入精度|26.175|26.175|是|
|[phone-scan](evidence/phone-scan.png)|重放到 540 ms|6|6|是|
|[phone-scanLast](evidence/phone-scanLast.png)|校验末次回执前 1 ms|18|18|是|
|[phone-zip](evidence/phone-zip.png)|校验完成|20|20|是|
|[phone-pause](evidence/phone-pause.png)|暂停 20 秒|20|20|是|
|[phone-resume](evidence/phone-resume.png)|恢复后 154 ms|20|20|是|
|[phone-next](evidence/phone-next.png)|恢复后 155 ms|22|22|是|
|[phone-step](evidence/phone-step.png)|单步后暂停|24|24|是|
|[phone-fail](evidence/phone-fail.png)|距离回执 1 ms 时中断|24|24|是|
|[phone-retry](evidence/phone-retry.png)|重试一个完整间隔|26|26|是|
|[phone-forward](evidence/phone-forward.png)|快速改值 24→12.35→80|60|60|是|
|[phone-reverse](evidence/phone-reverse.png)|快速改值 80→12.35→24|32|32|是|
|[phone-upload](evidence/phone-upload.png)|仅压缩满值|70|70|是|
|[phone-almost](evidence/phone-almost.png)|重放 12299 ms|98.5|98.5|是|
|[phone-done](evidence/phone-done.png)|满值封箱，等候 25 秒|100|100|是|

## 独立重建

[原始 JSON](evidence/replay.json) · [执行日志](evidence/replay.log)

|截图|操作|期望|实得|达标|
|---|---|---|---|---|
|[wide-build1](evidence/wide-build1.png)|独立重建 x=24|32|32|是|
|[wide-build2](evidence/wide-build2.png)|独立重建 x=80|60|60|是|
|[wide-build3](evidence/wide-build3.png)|独立重建 x=24|32|32|是|
|[phone-build1](evidence/phone-build1.png)|独立重建 x=24|32|32|是|
|[phone-build2](evidence/phone-build2.png)|独立重建 x=80|60|60|是|
|[phone-build3](evidence/phone-build3.png)|独立重建 x=24|32|32|是|

[离线边界日志](evidence/offline.log) · [反例日志](evidence/fault.log) · [独立判分](README.md)
