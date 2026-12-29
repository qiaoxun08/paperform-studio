import { SURVEY_SCHEMA } from './presets';
import type { FieldType, FormField, FormSchema } from './types';

export const defaultSchema: FormSchema = SURVEY_SCHEMA;

export function normalizeField(field: Partial<FormField> & { id: string }): FormField {
  const type: FieldType = field.type ?? 'text';
  return {
    id: field.id.trim(),
    label: field.label?.trim() || field.id.trim(),
    type,
    options: type === 'single' || type === 'multiple'
      ? (field.options ?? []).map((option) => option.trim()).filter(Boolean)
      : [],
    required: Boolean(field.required),
    ...(field.region ? { region: field.region } : {}),
  };
}

export function columnErrors(schema: FormSchema): string[] {
  const labels = new Set(['_confidence', '__proto__']);
  const errors: string[] = [];
  for (const field of schema.fields) {
    const label = field.label.trim();
    if (!label) errors.push('Every column needs a label.');
    else if (labels.has(label)) errors.push(`Duplicate or reserved column: ${label}`);
    labels.add(label);
  }
  return errors;
}

export function validateSchema(schema: FormSchema): string[] {
  const errors: string[] = [];
  if (!schema.title.trim()) errors.push('Schema title is required.');
  if (schema.fields.length === 0) errors.push('At least one field is required.');
  errors.push(...columnErrors(schema));
  const ids = new Set<string>();
  for (const field of schema.fields) {
    if (!field.id.trim()) errors.push('Every field needs an id.');
    if (Object.hasOwn(Object.prototype, field.id)) errors.push(`Reserved field id: ${field.id}`);
    if (ids.has(field.id)) errors.push(`Duplicate field id: ${field.id}`);
    ids.add(field.id);
    if ((field.type === 'single' || field.type === 'multiple') && field.options.length < 2) {
      errors.push(`${field.label} needs at least two options.`);
    }
  }
  return errors;
}

export function serializeSchema(schema: FormSchema): string {
  return JSON.stringify(schema, null, 2) + '\n';
}

export function parseSchemaJson(raw: string): FormSchema {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('Schema JSON could not be parsed.');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Schema JSON must be an object with title and fields.');
  }
  const obj = parsed as Record<string, unknown>;
  if (typeof obj.title !== 'string' || !Array.isArray(obj.fields)) {
    throw new Error('Schema JSON requires a string "title" and array "fields".');
  }
  const fields: FormField[] = obj.fields.map((item) => {
    if (!item || typeof item !== 'object' || typeof (item as Record<string, unknown>).id !== 'string') {
      throw new Error('Every field entry in Schema JSON requires a string "id".');
    }
    const candidate = item as Partial<FormField> & { id: string };
    return normalizeField(candidate);
  });
  const schema: FormSchema = { title: obj.title.trim(), fields };
  const errors = validateSchema(schema);
  if (errors.length) {
    throw new Error(errors.join(' '));
  }
  return schema;
}

export function buildRecognitionPrompt(schema: FormSchema): string {
  const fieldLines = schema.fields.map((field) => {
    const options = field.options.length ? ` Options: ${field.options.join(' | ')}` : '';
    return `- ${field.id} (${field.type}${field.required ? ', required' : ''}) — ${field.label}.${options}`;
  });
  return [
    `You are extracting data from a document titled "${schema.title}".`,
    'Return only valid JSON with this exact shape:',
    '{"values":{"field_id":value},"confidence":{"field_id":0.0},"low_confidence":["field_id"],"regions":{"field_id":[x,y,w,h]},"notes":[]}',
    'Values must match the declared field type. Use null when the answer is absent or unreadable.',
    'For multiple fields, return an array of selected option labels.',
    'For regions, optionally return normalized [x, y, width, height] boxes in 0..1 coordinates.',
    'Do not invent answers. Put uncertain fields in low_confidence.',
    'Fields:',
    ...fieldLines,
  ].join('\n');
}
