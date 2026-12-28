import type { FieldValue, FormSchema, RecognitionResult } from './types';

function displayValue(value: FieldValue): string {
  if (Array.isArray(value)) return value.join('; ');
  if (value === null || value === undefined) return '';
  return String(value);
}

export function toRecords(schema: FormSchema, result: RecognitionResult): Record<string, string>[] {
  return [{
    ...Object.fromEntries(schema.fields.map((field) => [field.label, displayValue(result.values[field.id])])),
    _confidence: schema.fields.map((field) => `${field.id}:${Math.round((result.confidence[field.id] ?? 0) * 100)}%`).join('; '),
  }];
}

export function exportJson(schema: FormSchema, result: RecognitionResult): Blob {
  return new Blob([JSON.stringify({ schema, result }, null, 2)], { type: 'application/json' });
}

export function exportCsv(schema: FormSchema, result: RecognitionResult): Blob {
  const rows = toRecords(schema, result);
  const headers = [...schema.fields.map((field) => field.label), '_confidence'];
  const escape = (value: string) => /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  const csv = [headers, ...rows.map((row) => headers.map((header) => escape(row[header] ?? '')))]
    .map((row) => row.join(','))
    .join('\n');
  return new Blob([csv], { type: 'text/csv;charset=utf-8' });
}

export async function exportXlsx(schema: FormSchema, result: RecognitionResult): Promise<Blob> {
  const XLSX = await import('xlsx');
  const sheet = XLSX.utils.json_to_sheet(toRecords(schema, result));
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, 'Extracted');
  const output = XLSX.write(book, { type: 'array', bookType: 'xlsx' });
  return new Blob([output], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
