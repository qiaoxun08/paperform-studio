# Architecture

## Schema

`src/schema.ts` defines field normalization, validation, and the extraction prompt. The schema is the source of truth for recognition and export.

## Providers

`src/provider.ts` contains a deterministic mock provider and an OpenAI-compatible vision provider. Provider credentials are held in page memory only.

## Studio and export

`src/App.tsx` orchestrates upload, schema editing, recognition, correction, and export. `src/export.ts` produces JSON, CSV, and Excel output.

## Quality boundary

The default path is local and synthetic. Remote providers are opt-in and require explicit user configuration.
