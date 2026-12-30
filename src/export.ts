import { strToU8, zipSync } from 'fflate';
import { columnErrors } from './schema';
import type { FieldValue, FormSchema, RecognitionResult } from './types';

type Results = RecognitionResult | RecognitionResult[];

function exportValue(field: FormSchema['fields'][number], value: FieldValue): string {
  if (value == null) return '';
  if (field.type === 'multiple') {
    if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
      throw new Error(`${field.id} must be an array of strings.`);
    }
    return value.join('; ');
  }
  if (Array.isArray(value) || typeof value === 'object') throw new Error(`${field.id} must be a scalar value.`);
  if (field.type === 'number') {
    const numeric = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(numeric)) throw new Error(`${field.id} must be numeric.`);
    return String(numeric);
  }
  if (typeof value !== 'string') throw new Error(`${field.id} must be text.`);
  return value;
}

export function toRecords(schema: FormSchema, results: Results): Record<string, string>[] {
  const errors = columnErrors(schema);
  if (errors.length) throw new Error(errors.join(' '));
  return [results].flat().map(result => ({
    ...Object.fromEntries(schema.fields.map(field => [field.label, exportValue(field, result.values[field.id])])),
    _confidence: schema.fields.filter(field => Number.isFinite(result.confidence[field.id]))
      .map(field => `${field.id}:${Math.round(result.confidence[field.id] * 100)}%`).join('; '),
  }));
}

export function exportJson(schema: FormSchema, results: Results): Blob {
  const rows = [results].flat();
  const payload = rows.length === 1 ? { schema, result: rows[0] } : { schema, results: rows };
  return new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
}

function csvCell(value: string): string {
  // Field names and answers can both come from untrusted forms.
  const text = /^\s*[=+@-]/.test(value) ? "'" + value : value;
  return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
}

export function exportCsv(schema: FormSchema, results: Results): Blob {
  const headers = [...schema.fields.map(field => field.label), '_confidence'];
  const rows = toRecords(schema, results).map(row => headers.map(header => row[header]));
  const csv = [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n');
  return new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
}

function xml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function inlineCell(value: string): string {
  return `<c t="inlineStr"><is><t xml:space="preserve">${xml(value)}</t></is></c>`;
}

function sheetXml(headers: string[], rows: Record<string, string>[]): string {
  const allRows = [headers, ...rows.map((row) => headers.map((header) => row[header] ?? ''))];
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${allRows
    .map((row, index) => `<row r="${index + 1}">${row.map(inlineCell).join('')}</row>`)
    .join('')}</sheetData></worksheet>`;
}

export async function exportXlsx(schema: FormSchema, results: Results): Promise<Blob> {
  const headers = [...schema.fields.map(field => field.label), '_confidence'];
  const rows = toRecords(schema, results);
  const files: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`),
    '_rels/.rels': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`),
    'xl/workbook.xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheets><sheet name="Extracted" sheetId="1" r:id="rId1"/></sheets>
</workbook>`),
    'xl/_rels/workbook.xml.rels': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`),
    'xl/worksheets/sheet1.xml': strToU8(sheetXml(headers, rows)),
  };
  const output = zipSync(files, { level: 6 });
  return new Blob([output], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
