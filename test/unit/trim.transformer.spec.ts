import { TransformFnParams } from 'class-transformer';
import { describe, expect, it } from 'vitest';

import { trimTransformer } from '../../libs/common/src/shared/transformers/trim.transformer';

const params = (value: unknown): TransformFnParams => ({ value }) as TransformFnParams;

describe('trimTransformer', () => {
  it('returns null for null/undefined', () => {
    expect(trimTransformer(params(null))).toBeNull();
    expect(trimTransformer(params(undefined))).toBeNull();
  });

  it('trims a string', () => {
    expect(trimTransformer(params('  hello  '))).toBe('hello');
  });

  it('trims string items inside an array and leaves non-strings untouched', () => {
    expect(trimTransformer(params(['  a ', ' b', 5]))).toEqual(['a', 'b', 5]);
  });

  it('passes non-string scalars through unchanged', () => {
    expect(trimTransformer(params(42))).toBe(42);
  });
});
