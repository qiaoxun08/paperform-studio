# Paperform Studio

Check extracted answers against a paper form and export them to Excel, CSV or JSON. The sample uses fixed answers. Reading your own forms requires a vision model.

[Live demo](https://qiaoxun08.github.io/paperform-studio/) · [简体中文](README_CN.md) · [Quick start](#quick-start) · [![CI](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

![Loading a sample, editing answers and exporting a record](assets/demo.gif)

## Quick start

Use Node.js 20+ and npm 10+. Open the URL printed by Vite.

```bash
git clone https://github.com/qiaoxun08/paperform-studio.git
cd paperform-studio
npm ci
npm run dev
```

## Your first export

Switch to **EN**, click **Use synthetic sample**, leave **Mock** selected and click **Recognize**. Edit `A-17`, then export Excel. Look for the updated value and the original `_confidence` column in the `Extracted` sheet.

- **Mock** returns fixed answers by field ID. It runs locally and does no OCR. Add a new required field before recognition to see the review flag.
- **Vision** sends the field definitions, selected images and any supplied API key to your configured OpenAI-compatible endpoint. Use a trusted provider and a non-sensitive sample. The app does not save images or keys to localStorage.
- **Export** creates one record per recognition, even with multiple images. JSON preserves the schema and result. CSV and Excel use field labels as columns, so choose unique labels.

[Sample form](public/samples/sample-form.svg) · [Field types](src/schema.ts) · [Providers](src/provider.ts) · [Export code](src/export.ts)

Run `npm run check` to test and build.

[Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT](LICENSE)
