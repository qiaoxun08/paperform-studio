import { describe, expect, it } from 'vitest';
import { mockRecognize } from '../src/provider';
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
