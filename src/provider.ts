import { buildRecognitionPrompt } from './schema';
import type { FieldRegion, FieldValue, FormSchema, ProviderConfig, RecognitionResult } from './types';

interface MockEntry {
  value: FieldValue;
  confidence: number;
  low?: boolean;
}

const demoEntries: Record<string, MockEntry> = {
  // Default Community Program Feedback sample (keeps exact mismatch: Design vs Robotics)
  respondent_code: { value: 'A-17', confidence: 0.97 },
  program: { value: 'Robotics', confidence: 0.62, low: true },
  satisfaction: { value: 'Good', confidence: 0.97 },
  topics: { value: ['AI', 'Electronics'], confidence: 0.97 },
  comments: { value: 'More hands-on time, please.', confidence: 0.97 },
  // Expense Receipt sample (deliberate digit swap: 138.24 vs 183.24)
  invoice_no: { value: 'INV-2026-0419', confidence: 0.98 },
  vendor: { value: 'Northstar Print Lab', confidence: 0.95 },
  invoice_date: { value: '2026-12-18', confidence: 0.96 },
  category: { value: 'Supplies', confidence: 0.94 },
  subtotal: { value: '128.00', confidence: 0.96 },
  tax: { value: '10.24', confidence: 0.94 },
  total_amount: { value: '183.24', confidence: 0.58, low: true },
  // Lab Inspection Log sample (deliberate status mismatch: Pass vs Needs check)
  sample_id: { value: 'LAB-09', confidence: 0.98 },
  operator: { value: 'L. Chen', confidence: 0.95 },
  temperature_c: { value: '22.4', confidence: 0.96 },
  status: { value: 'Needs check', confidence: 0.61, low: true },
  notes: { value: 'Zero drift observed during 30m hold.', confidence: 0.92 },
};

export function manualRecord(schema: FormSchema): RecognitionResult {
  const regions: Record<string, FieldRegion> = {};
  for (const field of schema.fields) {
    if (field.region) regions[field.id] = field.region;
  }
  return {
    values: Object.fromEntries(schema.fields.map((field) => [field.id, field.type === 'multiple' ? [] : null])),
    confidence: {},
    lowConfidence: [],
    provider: 'manual',
    notes: [],
    ...(Object.keys(regions).length ? { regions } : {}),
  };
}

export function mockRecognize(schema: FormSchema): RecognitionResult {
  const values: Record<string, FieldValue> = {};
  const confidence: Record<string, number> = {};
  const lowConfidence: string[] = [];
  const regions: Record<string, FieldRegion> = {};

  for (const field of schema.fields) {
    const fallback = field.type === 'multiple' ? [] : field.type === 'number' ? null : '';
    const known = Object.hasOwn(demoEntries, field.id);
    if (known) {
      const entry = demoEntries[field.id];
      values[field.id] = entry.value;
      confidence[field.id] = entry.confidence;
      if (entry.low) lowConfidence.push(field.id);
    } else {
      values[field.id] = fallback;
      confidence[field.id] = 0.72;
      if (field.required) lowConfidence.push(field.id);
    }
    if (field.region) regions[field.id] = field.region;
  }

  return {
    values,
    confidence,
    lowConfidence,
    provider: 'mock',
    notes: ['Synthetic demo result. No image was uploaded.'],
    ...(Object.keys(regions).length ? { regions } : {}),
  };
}

function parseJsonResponse(raw: string): RecognitionResult {
  const text = raw.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  const parsed = JSON.parse(text.slice(start, end + 1));
  return {
    values: parsed.values ?? {},
    confidence: parsed.confidence ?? {},
    lowConfidence: Array.isArray(parsed.low_confidence) ? parsed.low_confidence : [],
    notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    ...(parsed.regions && typeof parsed.regions === 'object' ? { regions: parsed.regions } : {}),
    provider: 'openai-compatible',
  };
}

export async function recognize(
  schema: FormSchema,
  images: string[],
  config: ProviderConfig,
): Promise<RecognitionResult> {
  if (config.kind === 'mock') return mockRecognize(schema);
  if (!images.length) throw new Error('Select at least one image before using a vision provider.');
  if (!config.baseUrl.trim()) throw new Error('Base URL is required for the vision provider.');
  if (!config.model.trim()) throw new Error('Model is required for the vision provider.');

  const content: Array<Record<string, unknown>> = [{ type: 'text', text: buildRecognitionPrompt(schema) }];
  for (const image of images) content.push({ type: 'image_url', image_url: { url: image } });

  const response = await fetch(`${config.baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(config.apiKey ? { Authorization: `Bearer ${config.apiKey}` } : {}),
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0,
      messages: [{ role: 'user', content }],
    }),
  });
  if (!response.ok) throw new Error(`Vision provider returned HTTP ${response.status}.`);
  const payload = await response.json();
  const raw = payload?.choices?.[0]?.message?.content;
  if (typeof raw !== 'string') throw new Error('Vision provider returned no message content.');
  return parseJsonResponse(raw);
}
