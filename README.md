# Paperform Studio

Review a paper form beside its source photo, correct low-confidence answers, and export several records into one Excel workbook. No API key is needed for the samples or manual entry.

[Fix a survey](https://qiaoxun08.github.io/paperform-studio/?lang=en&demo=1) · [Fix an invoice](https://qiaoxun08.github.io/paperform-studio/?lang=en&demo=1&preset=invoice) · [Fix a lab log](https://qiaoxun08.github.io/paperform-studio/?lang=en&demo=1&preset=lab_log) · [简体中文](README_CN.md) · [![CI](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[![Correcting Robotics to Design with live source-region highlight and exporting Excel](assets/demo.gif)](https://qiaoxun08.github.io/paperform-studio/?lang=en&demo=1)

Each sample plants one deliberate mismatch: `Robotics` instead of `Design` on the survey, `183.24` instead of `138.24` on the invoice, and `Needs check` instead of `Pass` on the lab log. Focus a row to highlight the matching region on the source scan.

## Quick start

Use Node.js 20+ and npm 10+.

```bash
git clone https://github.com/qiaoxun08/paperform-studio.git
cd paperform-studio
npm ci
npm run dev
```

## Export your first two-row batch

1. Open [the survey sample](https://qiaoxun08.github.io/paperform-studio/?lang=en&demo=1), change **Program** from `Robotics` to `Design`, and press `Ctrl+Enter` (or click **Save row and add another**).
2. Click **Enter manually**, enter `A-18` as the respondent code, and click **Export Excel**.
3. Open the `Extracted` sheet: row 1 keeps `Design` and the original `program:62%` score in `_confidence`; row 2 keeps `A-18` with no confidence score.

## Notes on templates and privacy

- **Five templates** (`Survey`, `Invoice`, `Lab log`, `Registration`, `Grade sheet`) let you inspect and customize fields freely before loading a sample or dropping your own photo. Click **Try sample review** to test any template that ships with a synthetic scan.
- **Keyboard shortcuts**: `Alt+L` cycles through low-confidence fields; `Ctrl/Cmd+Enter` saves the active row to the batch.
- **Saved batch rows** can be edited back into the table or removed before exporting to XLSX, CSV, or JSON. Schemas can also be imported and exported as JSON.
- **Mock** runs locally with preset values and no OCR. **OpenAI-compatible** sends the schema, selected images, and any API key you enter directly to the endpoint you configure; nothing is written to `localStorage`.

[Presets](src/presets.ts) · [Schema validation](src/schema.ts) · [Providers](src/provider.ts) · [Export code](src/export.ts) · [Tests](tests/review.test.ts)

Run `npm run check` to typecheck, test, and build.

[Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT](LICENSE)
