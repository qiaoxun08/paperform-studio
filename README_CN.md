# Paperform Studio

对照问卷照片校对识别结果，改完导出 Excel、CSV 或 JSON。内置样张用的是预设答案，识别自己的照片需要接入视觉模型。

[在线演示](https://qiaoxun08.github.io/paperform-studio/) · [English](README.md) · [快速开始](#快速开始) · [![CI](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

![加载合成样张、校对答案并导出记录](assets/demo.gif)

## 快速开始

准备 Node.js 20+ 和 npm 10+，执行后打开 Vite 打印的地址。

```bash
git clone https://github.com/qiaoxun08/paperform-studio.git
cd paperform-studio
npm ci
npm run dev
```

## 导出第一份结果

点「使用合成样张」，保留 Mock 模式，点「开始识别」。把 `A-17` 改成另一个编号再导出 Excel，打开 `Extracted` 工作表，检查新编号和记录原始置信度的 `_confidence` 列。

- **模拟体验**按字段 ID 返回预设答案，全程在本机运行，不做图片文字识别。识别前新增一个必填字段，就能看到待校对标记。
- **真实识别**会将字段定义、所选图片和填入的 API Key 发给你配置的 OpenAI 兼容视觉服务。请选择可信服务，先用无敏感信息的样张测试。应用不会把图片或密钥写入 localStorage。
- **导出规则**为每次识别生成一条记录，即使选择了多张图片也是如此。JSON 保留字段定义和结果，CSV 与 Excel 用字段名称做列名，请避免重名。

[查看样张](public/samples/sample-form.svg) · [字段类型](src/schema.ts) · [识别接口](src/provider.ts) · [导出实现](src/export.ts)

运行 `npm run check` 可完成测试与构建。

[架构](ARCHITECTURE.md) · [贡献指南](CONTRIBUTING.md) · [安全反馈](SECURITY.md) · [更新记录](CHANGELOG.md) · [MIT](LICENSE)
