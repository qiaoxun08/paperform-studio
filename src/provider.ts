import { buildRecognitionPrompt } from './schema';
import type { FieldValue, FormSchema, ProviderConfig, RecognitionResult } from './types';

const demoValues: Record<string, FieldValue> = {
  respondent_code: 'A-17',
  program: 'Robotics',
  satisfaction: 'Good',
  topics: ['AI', 'Electronics'],
  comments: 'More hands-on time, please.',
};

export function mockRecognize(schema: FormSchema): RecognitionResult {
  const values: Record<string, FieldValue> = {};
  const confidence: Record<string, number> = {};
  const lowConfidence: string[] = [];
  for (const field of schema.fields) {
    const fallback = field.type === 'multiple' ? [] : field.type === 'number' ? null : '';
    values[field.id] = demoValues[field.id] ?? fallback;
    confidence[field.id] = demoValues[field.id] ? 0.97 : 0.72;
    if (!demoValues[field.id] && field.required) lowConfidence.push(field.id);
  }
  return {
    values,
    confidence,
    lowConfidence,
    provider: 'mock',
    notes: ['Synthetic demo result. No image was uploaded.'],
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
    provider: 'openai-compatible',
  };
}

export async function recognize(
  schema: FormSchema,
  images: string[],
  config: ProviderConfig,
): Promise<RecognitionResult> {
  if (config.kind === 'mock') return mockRecognize(schema);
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
