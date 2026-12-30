import { expect, it } from 'vitest';
import {
  createBatchEntry,
  editSavedEntry,
  getDisplayedImages,
  removeSavedEntry,
  saveActiveEntry,
  shouldShowHighlight,
} from '../src/batch';
import { exportJson } from '../src/export';
import { getPreset } from '../src/presets';
import { manualRecord, mockRecognize } from '../src/provider';
import { defaultSchema } from '../src/schema';

it('restores the invoice source image and values when editing an older saved row while survey is staged', () => {
  const invoiceSchema = getPreset('invoice').schema;
  const invoiceResult = mockRecognize(invoiceSchema);
  invoiceResult.values.invoice_no = 'INV-2026-0419';
  const invoiceImage = `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg><text>INV-2026-0419</text></svg>')}`;
  const surveyImage = `data:image/svg+xml;charset=utf-8,${encodeURIComponent('<svg><text>SURVEY-SAMPLE</text></svg>')}`;

  const activeInvoice = createBatchEntry(invoiceResult, [invoiceImage]);
  const afterSave = saveActiveEntry([], activeInvoice);
  expect(afterSave.saved).toHaveLength(1);
  expect(afterSave.activeEntry).toBeNull();

  // User stages a survey image before clicking edit on the old invoice row.
  const stagedImages = [surveyImage];
  expect(getDisplayedImages(afterSave.activeEntry, stagedImages)).toEqual([surveyImage]);

  const editingInvoice = editSavedEntry(afterSave.saved, afterSave.activeEntry, 0);
  expect(editingInvoice.saved).toHaveLength(0);
  expect(editingInvoice.activeEntry?.result.values.invoice_no).toBe('INV-2026-0419');

  const displayed = getDisplayedImages(editingInvoice.activeEntry, stagedImages);
  expect(displayed).toEqual([invoiceImage]);
  expect(displayed[0]).toContain('INV-2026-0419');
  expect(shouldShowHighlight(editingInvoice.activeEntry, displayed)).toBe(true);
});

it('switches back and forth between two rows with distinct images without mixing them up', () => {
  const schema = defaultSchema;
  const firstResult = mockRecognize(schema);
  firstResult.values.respondent_code = 'ROW-A';
  const secondResult = mockRecognize(schema);
  secondResult.values.respondent_code = 'ROW-B';
  const imageA = 'data:image/svg+xml;charset=utf-8,%3Csvg%3EA%3C%2Fsvg%3E';
  const imageB = 'data:image/svg+xml;charset=utf-8,%3Csvg%3EB%3C%2Fsvg%3E';

  const savedAfterA = saveActiveEntry([], createBatchEntry(firstResult, [imageA]));
  const activeB = createBatchEntry(secondResult, [imageB]);

  expect(getDisplayedImages(activeB, [])).toEqual([imageB]);

  const switchedToA = editSavedEntry(savedAfterA.saved, activeB, 0);
  expect(switchedToA.activeEntry?.result.values.respondent_code).toBe('ROW-A');
  expect(getDisplayedImages(switchedToA.activeEntry, [])).toEqual([imageA]);
  expect(switchedToA.saved).toHaveLength(1);
  expect(switchedToA.saved[0].sourceImages).toEqual([imageB]);

  const switchedBackToB = editSavedEntry(switchedToA.saved, switchedToA.activeEntry, 0);
  expect(switchedBackToB.activeEntry?.result.values.respondent_code).toBe('ROW-B');
  expect(getDisplayedImages(switchedBackToB.activeEntry, [])).toEqual([imageB]);
  expect(switchedBackToB.saved[0].sourceImages).toEqual([imageA]);
});

it('hides highlight and never leaks staged images for a row without source images', () => {
  const manual = manualRecord(defaultSchema);
  const manualEntry = createBatchEntry(manual, []);
  const staged = ['data:image/png;base64,AAAA'];

  const displayed = getDisplayedImages(manualEntry, staged);
  expect(displayed).toEqual([]);
  expect(shouldShowHighlight(manualEntry, displayed)).toBe(false);

  const afterSave = saveActiveEntry([], manualEntry);
  expect(removeSavedEntry(afterSave.saved, 0)).toEqual([]);
});

it('keeps source images out of exported JSON', async () => {
  const invoiceSchema = getPreset('invoice').schema;
  const invoiceResult = mockRecognize(invoiceSchema);
  const entry = createBatchEntry(invoiceResult, ['data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C%2Fsvg%3E']);

  const singlePayload = JSON.parse(await exportJson(invoiceSchema, [entry.result]).text());
  expect(singlePayload.result).toEqual(invoiceResult);
  expect(singlePayload.result).not.toHaveProperty('sourceImages');
  expect(JSON.stringify(singlePayload)).not.toContain('data:image/');

  const second = manualRecord(invoiceSchema);
  const multiPayload = JSON.parse(await exportJson(invoiceSchema, [entry.result, second]).text());
  expect(multiPayload.results).toEqual([invoiceResult, second]);
  expect(multiPayload.results[0]).not.toHaveProperty('sourceImages');
  expect(JSON.stringify(multiPayload)).not.toContain('data:image/');
});

it('returns an edited row to its original batch position', () => {
  const make = (id: string) => {
    const result = manualRecord(defaultSchema);
    result.values.respondent_code = id;
    return createBatchEntry(result, []);
  };
  const [a, b, c, unsaved] = [make('a'), make('b'), make('c'), make('unsaved')];
  const edited = editSavedEntry([a, b, c], unsaved, 1);
  expect(edited.saved.map((entry) => entry.result.values.respondent_code)).toEqual(['a', 'c', 'unsaved']);
  const saved = saveActiveEntry(edited.saved, edited.activeEntry);
  expect(saved.saved.map((entry) => entry.result.values.respondent_code)).toEqual(['a', 'b', 'c', 'unsaved']);
  expect(saved.saved[1].returnIndex).toBeUndefined();
});
