[![Paperform Studio — 对照原图校对纸质单据，修正识别错填并导出 Excel](assets/cover.png)](https://demo.xunqiao.xyz/paperform-studio/?lang=zh&demo=1)

[校对问卷样张](https://demo.xunqiao.xyz/paperform-studio/?lang=zh&demo=1) · [校对发票样张](https://demo.xunqiao.xyz/paperform-studio/?lang=zh&demo=1&preset=invoice) · [校对实验记录](https://demo.xunqiao.xyz/paperform-studio/?lang=zh&demo=1&preset=lab_log)（[海外 / GitHub Pages 备用](https://qiaoxun08.github.io/paperform-studio/?lang=zh&demo=1)）· [更多项目](https://xunqiao.xyz/projects) · [快速开始](#快速开始) · [English](README.md)

对照原图校对纸质单据，改完错填后把多份记录合并导出成一张 Excel。试用样张和手动录入全程不需要 API Key。

<p align="center">
  <a href="https://demo.xunqiao.xyz/paperform-studio/?lang=zh&demo=1"><img src="assets/demo.gif" width="760" alt="对照原图高亮区域把 Robotics 改成 Design 并导出 Excel"></a>
</p>

*三份自带样张各留了一处错：问卷里是 `Robotics`（原图勾了 `Design`），发票里是 `183.24`（原图是 `138.24`），实验单里是 `Needs check`（原图勾了 `Pass`）。聚焦右侧表格行，左侧原图会直接框出对应区域。*

## 快速开始

准备 Node.js 20+ 和 npm 10+。

```bash
git clone https://github.com/qiaoxun08/paperform-studio.git
cd paperform-studio
npm ci
npm run dev
```

## 导出第一份两行结果

1. 打开[问卷样张](https://demo.xunqiao.xyz/paperform-studio/?lang=zh&demo=1)，把 **Program** 从 `Robotics` 改成 `Design`，按 `Ctrl+Enter`（或点「存入本批，继续下一份」）。
2. 点「手动录入」，编号填 `A-18`，点「导出 Excel」。
3. 打开 `Extracted` 工作表：第一行是 `Design`，`_confidence` 仍保留原始 `program:62%`；第二行是 `A-18`，手动录入无置信度。

<details>
<summary>展开查看发票和实验记录单校对视图</summary>

[![发票样张联动高亮 138.24，右侧 Total amount 为错填的 183.24](assets/invoice-review.png)](https://demo.xunqiao.xyz/paperform-studio/?lang=zh&demo=1&preset=invoice)

*报销发票样张（`INV-2026-0419`）：聚焦 **Total amount** 时左侧框出原图 `138.24`，一眼看清识别成了 `183.24`。*

[![实验记录单样张联动高亮勾选的 Pass，右侧 Status 为错填的 Needs check](assets/lab-log-review.png)](https://demo.xunqiao.xyz/paperform-studio/?lang=zh&demo=1&preset=lab_log)

*实验记录单样张（`LAB-09`）：聚焦 **Status** 时左侧框出勾选了 **Pass** 的区域，方便立刻修正 `Needs check`。*

</details>

## 模板、快捷键与隐私

| 模板 | 预设 ID | 自带样张 | 预埋错填 |
| --- | --- | :---: | --- |
| 纸质问卷 | `survey` | 有 | `Robotics` → `Design` |
| 报销发票 | `invoice` | 有 | `183.24` → `138.24` |
| 实验记录单 | `lab_log` | 有 | `Needs check` → `Pass` |
| 活动报名表 | `registration` | 手动 / 上传 | — |
| 成绩单 | `grade_sheet` | 手动 / 上传 | — |

- **快捷键**：`Alt+L` 在低置信度字段之间跳转，`Ctrl/Cmd+Enter` 将当前行存入本批。
- **批次与模板管理**：可自由切换模板或导入导出 Schema JSON，不会强行跳进校对页；想看模拟效果时点「试校对样张」。导出前可把已存入的行重新拉回编辑或删除。
- **隐私边界**：**Mock 模式**仅在本地填入预设答案，不做 OCR；**OpenAI 兼容模式**会把字段定义、所选图片和填入的密钥直接发给你配置的接口地址，不写入 `localStorage`。

## 代码导览

| 能力 | 实现 | 测试 |
| --- | --- | --- |
| 五套模板与合成样张 | [src/presets.ts](src/presets.ts) | [tests/review.test.ts](tests/review.test.ts) |
| 字段校验与提示词 | [src/schema.ts](src/schema.ts) | [tests/review.test.ts](tests/review.test.ts) |
| Mock 与 OpenAI 兼容接口 | [src/provider.ts](src/provider.ts) | [tests/review.test.ts](tests/review.test.ts) |
| XLSX / CSV / JSON 导出 | [src/export.ts](src/export.ts) | [tests/review.test.ts](tests/review.test.ts) |

运行 `npm run check` 完成类型检查、测试和构建。

[架构](ARCHITECTURE.md) · [贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [更新记录](CHANGELOG.md) · [MIT](LICENSE)

[![CI](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
