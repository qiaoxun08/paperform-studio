# Paperform Studio
> **一张纸质表单，30 秒变成可信的 Excel。**
>
> 本地优先的纸质表单识别工作台：上传照片、定义字段、低置信度校对，再导出 JSON、CSV 或 Excel。
>
> A local-first paper-form studio: upload photos, define fields, review uncertainty, and export JSON, CSV, or Excel.

**Paper in. Structured data out.**

Paperform Studio is a local-first browser tool for turning paper form photos into reviewed JSON, CSV, and Excel data. Define your fields, add one or more photos, choose the built-in mock provider or an OpenAI-compatible vision model, correct uncertain answers, and export the result.

The entire demo works without an API key: load the synthetic sample form and run the deterministic mock recognizer in under 30 seconds.

![Paperform Studio demo](assets/demo.gif)

## Why teams download it

- The first viewport proves the idea instead of describing it.
- The interaction exposes the mechanism instead of hiding it behind marketing copy.
- The repository is usable, testable, responsive, and safe to adapt.

## What makes it useful

- **Schema-driven recognition.** The prompt is generated from your field definitions instead of guessing a fixed form shape.
- **Review before export.** Every extracted value is editable and low-confidence fields are highlighted.
- **Local-first.** Images and API keys stay in the current browser session and are never written to localStorage.
- **Three export formats.** JSON for pipelines, CSV for spreadsheets, and `.xlsx` for Excel workflows.
- **No account or backend required.** The built-in mock provider makes the complete flow testable offline.

## Quick start

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Click **Use synthetic sample**, then **Recognize**.

For a production preview:

```bash
npm run preview
```

## Field schema

The studio supports:

- `text`
- `single` choice
- `multiple` choice
- `number`
- `date`

A field has a stable `id`, display label, type, optional choices, and a required flag. The recognition prompt asks the model to return:

```json
{
  "values": { "field_id": "value" },
  "confidence": { "field_id": 0.95 },
  "low_confidence": ["field_id"],
  "notes": []
}
```

## Recognition providers

### Mock

The default provider returns deterministic synthetic values. It is intended for demos, tests, and first-run experience.

### OpenAI-compatible

Choose **OpenAI-compatible** and enter:

- Base URL, for example `https://api.example.invalid/v1`
- Model name
- API key, held only in page memory

The browser sends the schema prompt and image data URLs to `/chat/completions`. Depending on the provider, CORS must be allowed. For stricter providers, put a small local proxy in front of the API.

## Privacy

- Images are read in the browser and are not uploaded unless you explicitly select a remote provider.
- API keys are never stored in `localStorage`, logs, exports, or the repository.
- The synthetic sample and mock results contain no personal data.
- The app has no analytics, account system, or background sync.

## Project shape

```text
src/
  schema.ts       schema normalization, validation, prompt builder
  provider.ts     mock and OpenAI-compatible recognition providers
  export.ts       JSON, CSV, and Excel exporters
  App.tsx         three-step studio interface
  styles.css      responsive visual system
public/samples/   original synthetic sample form
tests/            schema, provider, and export tests
```

## GitHub Pages

The Vite config uses `base: './'`, so the built app works from a project Pages URL such as:

```text
https://<user>.github.io/paperform-studio/
```

The included `deploy-playground.yml` workflow deploys the `dist/` directory with GitHub Actions.

## License

MIT.
