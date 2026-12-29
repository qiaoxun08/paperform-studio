# Changelog

## 0.2.1

- Fixed `.scan-highlight` horizontal letterbox drift across narrow and wide viewports by shrinking `.scan-stage` to the exact painted image bounds.
- Stopped template clicks from hijacking the user into review mode; added an explicit **Try sample review** button and `?demo=1&preset=invoice|lab_log` deep links.
- Increased `.studio` `scroll-margin-top` to 76px so mobile jumps do not clip the panel heading behind the sticky topbar.

## 0.2.0

- Expanded from paper surveys into a multi-document local review workbench with 5 presets: Survey, Invoice/Expense Receipt, Lab Inspection Log, Event Registration, and Grade Sheet.
- Added embedded synthetic SVG samples for Invoice (`INV-2026-0419`) and Lab Log (`LAB-09`) with deliberate OCR mismatches to verify human review flows offline.
- Added live source-image field region highlighting on row hover or input focus.
- Added keyboard-first review shortcuts (`Alt+L` next low-confidence field, `Ctrl/Cmd+Enter` save row to batch).
- Added Schema JSON import/export and saved batch row edit/delete controls.

## Unreleased

- Review a deliberately mismatched sample, enter rows manually and export a batch from one tab.
- Check column collisions, quote CSV headers and preserve original scores in edited rows.

## 0.1.0

- Add schema-driven paper form recognition studio.
- Add a deterministic mock vision provider and OpenAI-compatible provider.
- Add live JSON, CSV, and Excel export.
- Add synthetic demo form, bilingual UI, tests, CI, and Pages workflow.
