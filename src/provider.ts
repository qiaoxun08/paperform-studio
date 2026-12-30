import { buildRecognitionPrompt } from './schema';
import type { FieldRegion, FieldValue, FormSchema, ProviderConfig, RecognitionResult } from './types';

interface MockEntry {
  value: FieldValue;
  confidence: number;
  low?: boolean;
}

const demoEntries: Record<string, MockEntry> = {
  respondent_code: { value: 'A-17', confidence: 0.97 },
  program: { value: 'Robotics', confidence: 0.62, low: true },
  satisfaction: { value: 'Good', confidence: 0.97 },
  topics: { value: ['AI', 'Electronics'], confidence: 0.97 },
  comments: { value: 'More hands-on time, please.', confidence: 0.97 },
  invoice_no: { value: 'INV-2026-0419', confidence: 0.98 },
  vendor: { value: 'Northstar Print Lab', confidence: 0.95 },
  invoice_date: { value: '2026-12-18', confidence: 0.96 },
  category: { value: 'Supplies', confidence: 0.94 },
  subtotal: { value: '128.00', confidence: 0.96 },
  tax: { value: '10.24', confidence: 0.94 },
  total_amount: { value: '183.24', confidence: 0.58, low: true },
  sample_id: { value: 'LAB-09', confidence: 0.98 },
  operator: { value: 'L. Chen', confidence: 0.95 },
  temperature_c: { value: '22.4', confidence: 0.96 },
  status: { value: 'Needs check', confidence: 0.61, low: true },
  notes: { value: 'Zero drift observed during 30m hold.', confidence: 0.92 },
};

const MAX_PROVIDER_RESPONSE_BYTES = 2 * 1024 * 1024;
const PROVIDER_TIMEOUT_MS = 30_000;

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

function validatedValue(field: FormSchema['fields'][number], raw: unknown): FieldValue {
  if (raw == null) return null;
  if (field.type === 'multiple') {
    if (!Array.isArray(raw) || raw.some((item) => typeof item !== 'string' || !field.options.includes(item))) {
      throw new Error(`Provider returned an invalid multiple value for ${field.id}.`);
    }
    return [...raw] as string[];
  }
  if (field.type === 'number') {
    if (typeof raw !== 'number' || !Number.isFinite(raw)) throw new Error(`Provider returned an invalid number for ${field.id}.`);
    return raw;
  }
  if (typeof raw !== 'string' || raw.length > 10_000) throw new Error(`Provider returned an invalid text value for ${field.id}.`);
  if (field.type === 'single' && !field.options.includes(raw)) throw new Error(`Provider returned an unknown option for ${field.id}.`);
  if (field.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new Error(`Provider returned an invalid date for ${field.id}.`);
  return raw;
}

function validatedRegion(raw: unknown): FieldRegion {
  if (!Array.isArray(raw) || raw.length !== 4 || raw.some((value) => typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1)) {
    throw new Error('Provider returned an invalid region.');
  }
  if (raw[2] <= 0 || raw[3] <= 0) throw new Error('Provider returned an empty region.');
  return [raw[0], raw[1], raw[2], raw[3]];
}

export function parseJsonResponse(raw: string, schema: FormSchema): RecognitionResult {
  const text = raw.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('Vision provider did not return a JSON object.');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text.slice(start, end + 1));
  } catch {
    throw new Error('Vision provider returned malformed JSON.');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Vision provider response must be an object.');
  const source = parsed as Record<string, unknown>;
  const rawValues = source.values && typeof source.values === 'object' && !Array.isArray(source.values)
    ? source.values as Record<string, unknown>
    : {};
  const rawConfidence = source.confidence && typeof source.confidence === 'object' && !Array.isArray(source.confidence)
    ? source.confidence as Record<string, unknown>
    : {};

  const values: Record<string, FieldValue> = {};
  const confidence: Record<string, number> = {};
  const invalidFields = new Set<string>();
  for (const field of schema.fields) {
    try {
      values[field.id] = validatedValue(field, rawValues[field.id]);
    } catch {
      values[field.id] = field.type === 'multiple' ? [] : field.type === 'number' ? null : '';
      invalidFields.add(field.id);
    }
    const score = rawConfidence[field.id];
    confidence[field.id] = invalidFields.has(field.id)
      ? 0
      : typeof score === 'number' && Number.isFinite(score) ? Math.max(0, Math.min(1, score)) : 0;
  }

  const validIds = new Set(schema.fields.map((field) => field.id));
  const lowConfidence = [...new Set([
    ...(Array.isArray(source.low_confidence)
      ? source.low_confidence.filter((item): item is string => typeof item === 'string' && validIds.has(item))
      : []),
    ...invalidFields,
  ])];
  const notes = Array.isArray(source.notes)
    ? source.notes.filter((item): item is string => typeof item === 'string').slice(0, 20).map((item) => item.slice(0, 500))
    : [];
  const regions: Record<string, FieldRegion> = {};
  if (source.regions && typeof source.regions === 'object' && !Array.isArray(source.regions)) {
    for (const [id, region] of Object.entries(source.regions as Record<string, unknown>)) {
      if (!validIds.has(id)) continue;
      try {
        regions[id] = validatedRegion(region);
      } catch {
        // Invalid regions are omitted; they must never enter screenshots or exports.
      }
    }
  }

  return {
    values,
    confidence,
    lowConfidence,
    notes,
    ...(Object.keys(regions).length ? { regions } : {}),
    provider: 'openai-compatible',
  };
}

function providerEndpoint(baseUrl: string): URL {
  let url: URL;
  try {
    url = new URL(`${baseUrl.replace(/\/$/, '')}/chat/completions`);
  } catch {
    throw new Error('Base URL must be a valid absolute URL.');
  }
  const hostname = url.hostname.toLowerCase();
  const privateHost = hostname === 'localhost' || hostname.endsWith('.local') || hostname === '::1' || hostname === '[::1]'
    || /^127\./.test(hostname) || /^10\./.test(hostname) || /^192\.168\./.test(hostname)
    || /^172\.(1[6-9]|2\d|3[01])\./.test(hostname);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || privateHost) {
    throw new Error('Vision provider must use an HTTPS host without embedded credentials, query, fragment, or a private/local hostname.');
  }
  return url;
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
  const endpoint = providerEndpoint(config.baseUrl);

  const content: Array<Record<string, unknown>> = [{ type: 'text', text: buildRecognitionPrompt(schema) }];
  for (const image of images) content.push({ type: 'image_url', image_url: { url: image } });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      redirect: 'manual',
      signal: controller.signal,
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
    if (response.status >= 300 && response.status < 400) throw new Error('Vision provider redirects are not allowed.');
    if (!response.ok) throw new Error(`Vision provider returned HTTP ${response.status}.`);
    const declaredLength = Number(response.headers.get('content-length') ?? 0);
    if (declaredLength > MAX_PROVIDER_RESPONSE_BYTES) throw new Error('Vision provider response is too large.');
    const text = await response.text();
    if (new TextEncoder().encode(text).length > MAX_PROVIDER_RESPONSE_BYTES) throw new Error('Vision provider response is too large.');
    let payload: unknown;
    try {
      payload = JSON.parse(text);
    } catch {
      throw new Error('Vision provider returned malformed JSON.');
    }
    const raw = (payload as { choices?: Array<{ message?: { content?: unknown } }> })?.choices?.[0]?.message?.content;
    if (typeof raw !== 'string') throw new Error('Vision provider returned no message content.');
    return parseJsonResponse(raw, schema);
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw new Error(`Vision provider timed out after ${PROVIDER_TIMEOUT_MS}ms.`);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
