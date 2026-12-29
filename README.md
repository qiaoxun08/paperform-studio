[![Paperform Studio — Review paper scans beside fields, fix mismatches and export Excel](assets/cover.png)](https://demo.xunqiao.xyz/paperform-studio/?lang=en&demo=1)

[Fix a survey](https://demo.xunqiao.xyz/paperform-studio/?lang=en&demo=1) · [Fix an invoice](https://demo.xunqiao.xyz/paperform-studio/?lang=en&demo=1&preset=invoice) · [Fix a lab log](https://demo.xunqiao.xyz/paperform-studio/?lang=en&demo=1&preset=lab_log) ([GitHub Pages fallback](https://qiaoxun08.github.io/paperform-studio/?lang=en&demo=1)) · [More projects](https://xunqiao.xyz/projects) · [Quick start](#quick-start) · [简体中文](README_CN.md)

Review a paper form beside its source photo, correct low-confidence answers, and export several records into one Excel workbook. No API key is needed for the samples or manual entry.

<p align="center">
  <a href="https://demo.xunqiao.xyz/paperform-studio/?lang=en&demo=1"><img src="assets/demo.gif" width="760" alt="Correcting Robotics to Design with live source-region highlight and exporting Excel"></a>
</p>

*Each sample plants one deliberate mismatch: `Robotics` instead of `Design` on the survey, `183.24` instead of `138.24` on the invoice, and `Needs check` instead of `Pass` on the lab log. Focus a row to highlight the matching region on the source scan.*

## Quick start

Use Node.js 20+ and npm 10+.

```bash
git clone https://github.com/qiaoxun08/paperform-studio.git
cd paperform-studio
npm ci
npm run dev
```

## Export your first two-row batch

1. Open [the survey sample](https://demo.xunqiao.xyz/paperform-studio/?lang=en&demo=1), change **Program** from `Robotics` to `Design`, and press `Ctrl+Enter` (or click **Save row and add another**).
2. Click **Enter manually**, enter `A-18` as the respondent code, and click **Export Excel**.
3. Open the `Extracted` sheet: row 1 keeps `Design` and the original `program:62%` score in `_confidence`; row 2 keeps `A-18` with no confidence score.

<details>
<summary>See the invoice and lab log review views</summary>

[![Invoice sample highlighting 138.24 while Total amount shows 183.24](assets/invoice-review.png)](https://demo.xunqiao.xyz/paperform-studio/?lang=en&demo=1&preset=invoice)

*Invoice preset (`INV-2026-0419`): focusing **Total amount** frames `138.24` on the source receipt so the transposed `183.24` stands out immediately.*

[![Lab log sample highlighting Pass while Status shows Needs check](assets/lab-log-review.png)](https://demo.xunqiao.xyz/paperform-studio/?lang=en&demo=1&preset=lab_log)

*Lab log preset (`LAB-09`): focusing **Status** frames the ticked **Pass** checkbox on the bench sheet while the extracted value shows `Needs check`.*

</details>

## Templates, shortcuts, and privacy

| Template | Preset ID | Synthetic sample | Planted mismatch |
| --- | --- | :---: | --- |
| Survey | `survey` | Yes | `Robotics` → `Design` |
| Invoice | `invoice` | Yes | `183.24` → `138.24` |
| Lab log | `lab_log` | Yes | `Needs check` → `Pass` |
| Registration | `registration` | Manual / upload | — |
| Grade sheet | `grade_sheet` | Manual / upload | — |

- **Shortcuts**: `Alt+L` cycles through low-confidence fields; `Ctrl/Cmd+Enter` saves the active row to the batch.
- **Batch & schema editing**: switch templates or import/export schema JSON freely without jumping into review mode; click **Try sample review** to load a synthetic scan. Saved rows can be edited back into the form or removed before exporting to XLSX, CSV, or JSON.
- **Privacy boundary**: **Mock** runs locally with preset values and no OCR. **OpenAI-compatible** sends the schema, selected images, and any API key you enter directly to the endpoint you configure; nothing is written to `localStorage`.

## Code map

| Capability | Implementation | Tests |
| --- | --- | --- |
| Five presets & synthetic scans | [src/presets.ts](src/presets.ts) | [tests/review.test.ts](tests/review.test.ts) |
| Schema validation & prompts | [src/schema.ts](src/schema.ts) | [tests/review.test.ts](tests/review.test.ts) |
| Mock & OpenAI-compatible providers | [src/provider.ts](src/provider.ts) | [tests/review.test.ts](tests/review.test.ts) |
| XLSX / CSV / JSON export | [src/export.ts](src/export.ts) | [tests/review.test.ts](tests/review.test.ts) |

Run `npm run check` to typecheck, test, and build.

[Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md) · [MIT](LICENSE)

[![CI](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml/badge.svg)](https://github.com/qiaoxun08/paperform-studio/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
