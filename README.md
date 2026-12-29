# Paperform Studio

Turn a stack of paper forms into one spreadsheet. Type answers next to each photo or review a vision model’s suggestions. The sample and manual entry need no API key.

[Fix a sample answer](https://qiaoxun08.github.io/paperform-studio/?lang=en&demo=1) · [Blank studio](https://qiaoxun08.github.io/paperform-studio/?lang=en) · [简体中文](README_CN.md) · [Quick start](#quick-start) · [![CI](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[![Correcting Robotics to Design and exporting the row](assets/demo.gif)](https://qiaoxun08.github.io/paperform-studio/?lang=en&demo=1)

The survey says **Design**. The mock deliberately says **Robotics**. Correct the highlighted Program field and try **Export Excel**.

## Quick start

Use Node.js 20+ and npm 10+. Open the URL printed by Vite.

```bash
git clone https://github.com/qiaoxun08/paperform-studio.git
cd paperform-studio
npm ci
npm run dev
```

## Your first export

1. Correct the sample and click **Save row and add another**. Several photos can describe a single form.
2. Choose **Enter manually** and type `A-18` for the next respondent. The export now includes **two rows**, including your current draft.
3. Export Excel. Check the `Extracted` sheet for Design in the first record and A-18 in the second. The first record retains the mock’s original `program:62%` in `_confidence`. Manual entries have no confidence score.

Saving a row releases its photos and locks the shared schema. The batch stays in this tab. Export before reloading or clearing it.

- **5 document presets** — switch between Survey, Invoice/Expense Receipt (`INV-2026-0419`), Lab Inspection Log (`LAB-09`), Event Registration, and Grade Sheet with one click, plus **Schema JSON import/export**.
- **Source region highlighting** — hovering or focusing a review row spotlights the matching region directly on the source image.
- **Keyboard-first review** — press `Alt+L` to jump to the next low-confidence field and `Ctrl/Cmd+Enter` to save the row into the batch.
- **Saved batch management** — edit or remove any previously saved row before exporting to Excel, CSV, or JSON.
- **Mock** returns fixed answers by field ID. It runs locally and does no OCR. Add a new required field before recognition to see the review flag.
- **Vision** sends the field definitions, selected images and any supplied API key to your configured OpenAI-compatible endpoint. Use a trusted provider and a non-sensitive sample. The app does not save images or keys to localStorage.
- **Export** checks for duplicate or reserved column names. JSON includes the schema and uses `result` for one row or `results` for several.

[Sample form](public/samples/sample-form.svg) · [Field types](src/schema.ts) · [Providers](src/provider.ts) · [Export code](src/export.ts)

Run `npm run check` to test and build.

[Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT](LICENSE)
