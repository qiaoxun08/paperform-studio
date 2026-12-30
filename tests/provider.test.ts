import { describe, expect, it } from 'vitest';
import { vi } from 'vitest';
import { mockRecognize, parseJsonResponse, recognize } from '../src/provider';
import { defaultSchema } from '../src/schema';

describe('mock provider', () => {
  it('returns a complete synthetic result', () => {
    const result = mockRecognize(defaultSchema);
    expect(result.provider).toBe('mock');
    expect(result.values.respondent_code).toBe('A-17');
    expect(result.values.topics).toEqual(['AI', 'Electronics']);
    expect(result.confidence.respondent_code).toBeGreaterThan(0.9);
  });
});

it('validates provider values, confidence, regions and HTTPS destinations', () => {
  const valid = parseJsonResponse(JSON.stringify({
    values: { respondent_code: 'A-1', program: 'Design', satisfaction: 'Good', topics: ['AI'], comments: null, injected: 'ignored' },
    confidence: { respondent_code: 2, program: -1, satisfaction: 0.5, topics: 0.5, comments: 0.5 },
    low_confidence: ['program', 'unknown'],
    regions: { respondent_code: [0.1, 0.1, 0.2, 0.2], program: [0, 0, 0, 1] },
    notes: ['ok'],
  }), defaultSchema);
  expect(valid.values.injected).toBeUndefined();
  expect(valid.confidence.respondent_code).toBe(1);
  expect(valid.confidence.program).toBe(0);
  expect(valid.lowConfidence).toEqual(['program']);
  expect(valid.regions?.program).toBeUndefined();

  const invalid = parseJsonResponse(JSON.stringify({ values: { program: 'Unknown', topics: 'AI' } }), defaultSchema);
  expect(invalid.values.program).toBe('');
  expect(invalid.values.topics).toEqual([]);
  expect(invalid.lowConfidence).toEqual(expect.arrayContaining(['program', 'topics']));
});

it('refuses insecure provider URLs before sending credentials', async () => {
  const send = vi.spyOn(globalThis, 'fetch');
  try {
    await expect(recognize(defaultSchema, ['data:image/png;base64,AA'], {
      kind: 'openai-compatible', baseUrl: 'http://provider.example', model: 'vision', apiKey: 'secret',
    })).rejects.toThrow(/HTTPS/);
    await expect(recognize(defaultSchema, ['data:image/png;base64,AA'], {
      kind: 'openai-compatible', baseUrl: 'https://localhost:8443', model: 'vision', apiKey: 'secret',
    })).rejects.toThrow(/private\/local/);
    expect(send).not.toHaveBeenCalled();
  } finally {
    send.mockRestore();
  }
});
