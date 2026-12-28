# Paperform Studio

[![CI](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **一张纸质表单，30 秒变成可信的 Excel。**
>
> 本地优先的纸质表单识别工作台：照片 → 字段定义 → 低置信度校对 → JSON / CSV / Excel。
>
> Paper in. Structured data out. A local-first paper-form studio: photos → field schema → uncertainty review → JSON, CSV, or Excel.

![Paperform Studio demo](assets/demo.gif)

## Why teams download it

- A concrete paper-to-data workflow, not a mock dashboard.
- Mock mode runs the complete experience without an API key.
- Low-confidence answers are highlighted and editable.
- Exports are ready for pipelines, spreadsheets, and Excel workflows.
- Images and API keys stay in the current browser session.

## Quick start

```bash
npm install
npm run dev
```

## How it works

1. Load a synthetic form or upload your own photos.
2. Define text, single-choice, multi-choice, number, and date fields.
3. Recognize with the built-in mock provider or an OpenAI-compatible vision model.
4. Review and correct low-confidence values.
5. Export JSON, CSV, or `.xlsx`.

## What is inside

| Area | What you get |
|---|---|
| Input | Multi-image upload and synthetic sample form |
| Schema | Field editor with stable IDs, labels, types, options, and required flags |
| Recognition | Deterministic Mock + OpenAI-compatible provider |
| Review | Editable values, confidence, low-confidence highlighting |
| Export | JSON, CSV, Excel |
| Privacy | No account, no localStorage persistence, no backend required |

## Minimal usage

```bash
npm install
npm run dev
```

Click **Use synthetic sample**, then **Recognize**, and export the result.

## Privacy and boundaries

Mock mode is fully local. Remote vision mode only sends the selected form images to the provider configured by the user.

## Requirements

- Node.js 20+
- npm 10+
- A modern evergreen browser for the playground or demo

## Project status

Active. The public scope is intentionally focused, documented, tested, and safe to adapt.

## Documentation

- `README_CN.md` — Chinese introduction
- `LICENSE` — MIT
- `CONTRIBUTING.md` — contribution boundaries
- `SECURITY.md` — security reporting
- `ARCHITECTURE.md` — project structure and boundaries
- `CONTRIBUTING.md` — contribution boundaries
- `SECURITY.md` — security reporting
- `CODE_OF_CONDUCT.md` — community expectations
- `CHANGELOG.md` — release history

## License

MIT.
