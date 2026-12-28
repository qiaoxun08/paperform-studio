# Paperform Studio
> **一张纸质表单，30 秒变成可信的 Excel。**
>
> 本地优先的纸质表单识别工作台：上传照片、定义字段、低置信度校对，再导出 JSON、CSV 或 Excel。

**纸质输入，结构化输出。**

Paperform Studio 是一个本地优先的浏览器工作台，把纸质表格照片整理成可校对的 JSON、CSV 和 Excel 数据。先定义字段，再上传照片，选择内置 Mock Provider 或 OpenAI-compatible 视觉模型，修正低置信度答案，最后导出。

整个 Demo 不需要 API Key：加载合成样张，点击识别，30 秒内体验完整流程。

![Paperform Studio 演示](assets/demo.gif)

## 为什么值得下载

- 首屏直接证明产品价值，而不是堆砌营销文案。
- 交互会暴露核心机制，方便理解和二次开发。
- 仓库可运行、可测试、可响应式适配，也方便安全改造。

## 为什么实用

- **表结构驱动识别**：识别提示词根据你的字段定义生成，不猜固定表单。
- **识别后人工校对**：每个结果都能编辑，低置信度字段会高亮。
- **本地优先**：图片和 API Key 只存在于当前浏览器会话，不写入 localStorage。
- **三种导出**：JSON、CSV、Excel。
- **无需账号和后端**：Mock Provider 可离线跑完整流程。

## 快速开始

```bash
npm install
npm run dev
```

打开 Vite 输出的本地地址，点击“使用合成样张”，再点击“开始识别”。

生产构建预览：

```bash
npm run preview
```

## 字段类型

支持：

- `text` 文本
- `single` 单选
- `multiple` 多选
- `number` 数字
- `date` 日期

每个字段包含稳定 `id`、显示名称、类型、选项和必填标记。识别结果格式：

```json
{
  "values": { "field_id": "value" },
  "confidence": { "field_id": 0.95 },
  "low_confidence": ["field_id"],
  "notes": []
}
```

## 识别 Provider

### Mock

默认 Provider 返回确定性的合成结果，适合 Demo、测试和第一次体验。

### OpenAI-compatible

选择 `OpenAI-compatible`，填写 Base URL、Model 和 API Key。API Key 只保存在当前页面内存中。浏览器会把提示词和图片 data URL 发送到 `/chat/completions`，因此 Provider 需要允许 CORS；严格限制跨域的 Provider 可以通过本地代理访问。

## 隐私

- 只有选择远程 Provider 时，图片才会离开浏览器。
- API Key 不会写入 localStorage、日志、导出文件或仓库。
- 合成样张和 Mock 结果不含真实个人数据。
- 没有分析、账号系统或后台同步。

## License

MIT。
