import { columnErrors } from './schema';
import type { FieldValue, FormSchema, RecognitionResult } from './types';

type Results = RecognitionResult | RecognitionResult[];

function displayValue(value: FieldValue): string {
  if (Array.isArray(value)) return value.join('; ');
  return value == null ? '' : String(value);
}

export function toRecords(schema: FormSchema, results: Results): Record<string, string>[] {
  const errors = columnErrors(schema);
  if (errors.length) throw new Error(errors.join(' '));
  return [results].flat().map(result => ({
    ...Object.fromEntries(schema.fields.map(field => [field.label, displayValue(result.values[field.id])])),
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

export async function exportXlsx(schema: FormSchema, results: Results): Promise<Blob> {
  const XLSX = await import('xlsx');
  const header = [...schema.fields.map(field => field.label), '_confidence'];
  const sheet = XLSX.utils.json_to_sheet(toRecords(schema, results), { header });
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'Extracted');
  const output = XLSX.write(book, { type: 'array', bookType: 'xlsx' });
  return new Blob([output], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
