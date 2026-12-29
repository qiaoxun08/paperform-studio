import type { FieldType, FormField, FormSchema } from './types';

export const defaultSchema: FormSchema = {
  title: 'Community Program Feedback',
  fields: [
    { id: 'respondent_code', label: 'Respondent code', type: 'text', options: [], required: true },
    { id: 'program', label: 'Program', type: 'single', options: ['Design', 'Robotics', 'Media'], required: true },
    { id: 'satisfaction', label: 'Satisfaction', type: 'single', options: ['Excellent', 'Good', 'Fair'], required: true },
    { id: 'topics', label: 'Interested topics', type: 'multiple', options: ['AI', 'Design', 'Electronics', 'Writing'], required: false },
    { id: 'comments', label: 'Comments', type: 'text', options: [], required: false },
  ],
};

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

export function buildRecognitionPrompt(schema: FormSchema): string {
  const fieldLines = schema.fields.map((field) => {
    const options = field.options.length ? ` Options: ${field.options.join(' | ')}` : '';
    return `- ${field.id} (${field.type}${field.required ? ', required' : ''}) — ${field.label}.${options}`;
  });
  return [
    `You are extracting data from a paper form titled "${schema.title}".`,
    'Return only valid JSON with this exact shape:',
    '{"values":{"field_id":value},"confidence":{"field_id":0.0},"low_confidence":["field_id"],"notes":[]}',
    'Values must match the declared field type. Use null when the answer is absent or unreadable.',
    'For multiple fields, return an array of selected option labels.',
    'Do not invent answers. Put uncertain fields in low_confidence.',
    'Fields:',
    ...fieldLines,
  ].join('\n');
}
