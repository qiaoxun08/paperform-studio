# Paperform Studio

对照原图校对纸质单据，改完错填后把多份记录合并导出成一张 Excel。试用样张和手动录入全程不需要 API Key。

[校对问卷样张](https://qiaoxun08.github.io/paperform-studio/?lang=zh&demo=1) · [校对发票样张](https://qiaoxun08.github.io/paperform-studio/?lang=zh&demo=1&preset=invoice) · [校对实验记录](https://qiaoxun08.github.io/paperform-studio/?lang=zh&demo=1&preset=lab_log) · [English](README.md) · [![CI](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[![对照原图高亮区域把 Robotics 改成 Design 并导出 Excel](assets/demo.gif)](https://qiaoxun08.github.io/paperform-studio/?lang=zh&demo=1)

三份自带样张各留了一处错：问卷里是 `Robotics`（原图勾了 `Design`），发票里是 `183.24`（原图是 `138.24`），实验单里是 `Needs check`（原图勾了 `Pass`）。聚焦右侧表格行，左侧原图会直接框出对应区域。

## 快速开始

准备 Node.js 20+ 和 npm 10+。

```bash
git clone https://github.com/qiaoxun08/paperform-studio.git
cd paperform-studio
npm ci
npm run dev
```

## 导出第一份两行结果

1. 打开[问卷样张](https://qiaoxun08.github.io/paperform-studio/?lang=zh&demo=1)，把 **Program** 从 `Robotics` 改成 `Design`，按 `Ctrl+Enter`（或点「存入本批，继续下一份」）。
2. 点「手动录入」，编号填 `A-18`，点「导出 Excel」。
3. 打开 `Extracted` 工作表：第一行是 `Design`，`_confidence` 仍保留原始 `program:62%`；第二行是 `A-18`，手动录入无置信度。

## 模板与隐私说明

- **五套模板**（纸质问卷 / 报销发票 / 实验记录单 / 活动报名表 / 成绩单）可以自由切换、修改字段或导入导出 Schema JSON，不会强行跳进校对页；想看模拟效果时点「试校对样张」。
- **快捷键**：`Alt+L` 在低置信度字段之间跳转，`Ctrl/Cmd+Enter` 将当前行存入本批。
- **批次管理**：导出前可以把已存入的行重新拉回编辑或删除。
- **Mock 模式**仅在本地填入预设答案，不做 OCR；**OpenAI 兼容模式**会把字段定义、所选图片和填入的密钥直接发给你配置的接口地址，不写入 `localStorage`。

[模板与样张](src/presets.ts) · [字段校验](src/schema.ts) · [识别接口](src/provider.ts) · [导出实现](src/export.ts) · [测试](tests/review.test.ts)

运行 `npm run check` 完成类型检查、测试和构建。

[架构](ARCHITECTURE.md) · [贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [更新记录](CHANGELOG.md) · [MIT](LICENSE)
