import { describe, expect, it } from 'vitest';
import { strFromU8, unzipSync } from 'fflate';
import { exportXlsx } from '../src/export';
import { DOCUMENT_PRESETS, getPreset } from '../src/presets';
import { mockRecognize } from '../src/provider';
import { parseSchemaJson, serializeSchema, validateSchema } from '../src/schema';

describe('document presets and schema import/export', () => {
  it('defines 5 valid presets with normalized region coordinates', () => {
    expect(DOCUMENT_PRESETS).toHaveLength(5);
    for (const preset of DOCUMENT_PRESETS) {
      expect(validateSchema(preset.schema)).toEqual([]);
      for (const field of preset.schema.fields) {
        if (!field.region) continue;
        const [x, y, w, h] = field.region;
        expect(x).toBeGreaterThanOrEqual(0);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(w).toBeGreaterThan(0);
        expect(h).toBeGreaterThan(0);
        expect(x + w).toBeLessThanOrEqual(1);
        expect(y + h).toBeLessThanOrEqual(1);
      }
    }
  });

  it('produces deliberate review mismatches and exports XLSX for invoice and lab_log presets', async () => {
    const invoice = getPreset('invoice');
    expect(invoice.sampleSvg).toContain('INV-2026-0419');
    const invResult = mockRecognize(invoice.schema);
    expect(invResult.lowConfidence).toContain('total_amount');
    expect(invResult.values.total_amount).toBe('183.24');
    invResult.values.total_amount = '138.24';
    const invBlob = await exportXlsx(invoice.schema, [invResult]);
    const invSheet = strFromU8(unzipSync(new Uint8Array(await invBlob.arrayBuffer()))['xl/worksheets/sheet1.xml']);
    expect(invSheet).toContain('<t xml:space="preserve">138.24</t>');

    const lab = getPreset('lab_log');
    expect(lab.sampleSvg).toContain('LAB-09');
    const labResult = mockRecognize(lab.schema);
    expect(labResult.lowConfidence).toContain('status');
    expect(labResult.regions?.status).toBeDefined();
  });

  it('round-trips schema JSON and rejects invalid or duplicate schemas', () => {
    const preset = getPreset('invoice');
    const serialized = serializeSchema(preset.schema);
    const parsed = parseSchemaJson(serialized);
    expect(parsed.title).toBe(preset.schema.title);
    expect(parsed.fields).toHaveLength(preset.schema.fields.length);

    expect(() => parseSchemaJson('not-json')).toThrow();
    expect(() => parseSchemaJson('{"title":"x","fields":[]}')).toThrow();
    expect(() => parseSchemaJson('{"title":"x","fields":[{"id":"__proto__","label":"Bad","type":"text"}]}')).toThrow();
  });
});
