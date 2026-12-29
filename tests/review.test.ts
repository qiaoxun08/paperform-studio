import { expect, it, vi } from 'vitest';
import * as XLSX from 'xlsx';
import { exportCsv, exportJson, exportXlsx, toRecords } from '../src/export';
import { manualRecord, mockRecognize, recognize } from '../src/provider';
import { defaultSchema, validateSchema } from '../src/schema';

it('keeps a human correction and the original confidence in a real two-row workbook', async () => {
  const sample = mockRecognize(defaultSchema);
  expect(sample.lowConfidence).toContain('program');
  sample.values.program = 'Design';
  const manual = manualRecord(defaultSchema);
  manual.values.respondent_code = '第二份';
  const results = [sample, manual];
  const blob = await exportXlsx(defaultSchema, results);
  const sheet = XLSX.read(await blob.arrayBuffer()).Sheets.Extracted;
  const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);
  expect(rows).toHaveLength(2);
  expect(rows[0].Program).toBe('Design');
  expect(rows[0]._confidence).toContain('program:62%');
  expect(rows[1]['Respondent code']).toBe('第二份');
  expect(rows[1]._confidence).toBe('');
  expect(JSON.parse(await exportJson(defaultSchema, results).text()).results).toEqual(results);
  expect(JSON.parse(await exportJson(defaultSchema, [sample]).text()).result).toEqual(sample);
});

it.each(['Program', ' Program ', '_confidence', '', '__proto__'])('prevents data loss for "%s"', label => {
  const schema = structuredClone(defaultSchema);
  schema.fields[0].label = label;
  expect(validateSchema(schema).length).toBeGreaterThan(0);
  expect(() => toRecords(schema, manualRecord(schema))).toThrow();
});

it('escapes headers, carriage returns and spreadsheet expressions in CSV', async () => {
  const schema = structuredClone(defaultSchema);
  schema.fields[0].label = '姓名, "全名"';
  const row = manualRecord(schema);
  row.values.respondent_code = ' =1+2';
  row.values.comments = 'line 1\rline 2';
  const csv = await exportCsv(schema, row).text();
  expect(csv).toContain('"姓名, ""全名"""');
  expect(csv).toContain("' =1+2");
  expect(csv).toContain('"line 1\rline 2"');
});

it('rejects empty remote requests before contacting a provider', async () => {
  const send = vi.spyOn(globalThis, 'fetch');
  try {
    await expect(recognize(defaultSchema, [], {
      kind: 'openai-compatible', baseUrl: 'https://example.invalid', model: 'vision', apiKey: '',
    })).rejects.toThrow('image');
    expect(send).not.toHaveBeenCalled();
  } finally {
    send.mockRestore();
  }
});
