# Paperform Studio

把多份纸质问卷整理成一张 Excel。可以对照原图手动录入，也可以接入视觉模型逐项校对。试用样张和手动录入都不需要密钥。

[校对示例问卷](https://qiaoxun08.github.io/paperform-studio/?lang=zh&demo=1) · [空白工作台](https://qiaoxun08.github.io/paperform-studio/?lang=zh) · [English](README.md) · [快速开始](#快速开始) · [![CI](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[![对照纸质问卷，把 Robotics 改成 Design 后导出](assets/demo.gif)](https://qiaoxun08.github.io/paperform-studio/?lang=zh&demo=1)

样张上勾的是 **Design**。模拟结果故意填成 **Robotics**。把高亮的 Program 改对，再试一次「导出 Excel」。

## 快速开始

准备 Node.js 20+ 和 npm 10+，执行后打开 Vite 打印的地址。

```bash
git clone https://github.com/qiaoxun08/paperform-studio.git
cd paperform-studio
npm ci
npm run dev
```

## 导出第一份结果

1. 纠正第一份样张，点「存入本批，继续下一份」。每份表可以包含多张图片。
2. 点「手动录入」，把第二份编号填成 `A-18`。本次导出应为 **2 行**，包括正在编辑的一行。
3. 导出 Excel，在 `Extracted` 工作表核对第一条记录的 Design 和第二条记录的编号。`_confidence` 中的 `program:62%` 是原始模拟值，手动录入行没有置信度。

批次只保留在当前页面。存入本批后会释放当前图片并锁定字段设置，请在刷新或清空前导出。

- **5 套文档模板** — 一键切换纸质问卷、报销发票（`INV-2026-0419`）、实验记录单（`LAB-09`）、活动报名表与成绩单，并支持 **Schema JSON 导入/导出**。
- **原图区域联动高亮** — 悬停或聚焦表格行时，左侧原图自动框选对应字段区域。
- **快捷键极速校对** — `Alt+L` 循环跳转低置信度字段，`Ctrl/Cmd+Enter` 直接存入本批。
- **批次行管理** — 导出前可随时重新编辑或删除已存入本批的任意记录。
- **模拟体验**按字段 ID 返回预设答案，全程在本机运行，不做图片文字识别。识别前新增一个必填字段，就能看到待校对标记。
- **真实识别**会将字段定义、所选图片和填入的 API Key 发给你配置的 OpenAI 兼容视觉服务。请选择可信服务，先用无敏感信息的样张测试。应用不会把图片或密钥写入 localStorage。
- **导出规则** · CSV 和 Excel 使用字段名称作列名，程序会拦截重名和保留列。JSON 保留字段定义，单行使用 `result`，多行使用 `results`。

[查看样张](public/samples/sample-form.svg) · [字段类型](src/schema.ts) · [识别接口](src/provider.ts) · [导出实现](src/export.ts)

运行 `npm run check` 可完成测试与构建。

[架构](ARCHITECTURE.md) · [贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [更新记录](CHANGELOG.md) · [MIT](LICENSE)
