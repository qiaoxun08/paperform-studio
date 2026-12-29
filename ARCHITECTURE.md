# Architecture

## Schema

`src/schema.ts` defines field normalization, validation, and the extraction prompt. The schema is the source of truth for recognition and export.

## Providers

`src/provider.ts` contains a deterministic mock provider and an OpenAI-compatible vision provider. Provider credentials are held in page memory only.

## Studio and export

`src/App.tsx` orchestrates upload, schema editing, recognition, correction, and export. `src/export.ts` produces JSON, CSV, and Excel output.

## Quality boundary

Sample answers are synthetic and manual entry creates blank values locally. A remote request requires a configured provider and at least one image. It sends the current images and schema, never prior rows. Each saved row releases the current images and keeps the schema fixed for that batch.

The active draft counts toward the export total. A single-row JSON file has `schema` and `result`. For a batch, `results` is an ordered array. Manual rows have no model scores. CSV uses UTF-8 with a BOM and prefixes formula-like text with an apostrophe. JSON retains the supplied text.
