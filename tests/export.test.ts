import { describe, expect, it } from 'vitest';
import { exportCsv, exportJson, toRecords } from '../src/export';
import { defaultSchema } from '../src/schema';
import { mockRecognize } from '../src/provider';

describe('exports', () => {
  it('flattens arrays and exposes confidence metadata', () => {
    const rows = toRecords(defaultSchema, mockRecognize(defaultSchema));
    expect(rows[0]['Interested topics']).toBe('AI; Electronics');
    expect(rows[0]._confidence).toContain('respondent_code:97%');
  });

  it('creates JSON and CSV blobs', async () => {
    const result = mockRecognize(defaultSchema);
    expect(JSON.parse(await exportJson(defaultSchema, result).text()).result.provider).toBe('mock');
    expect(await exportCsv(defaultSchema, result).text()).toContain('Interested topics');
  });
});
