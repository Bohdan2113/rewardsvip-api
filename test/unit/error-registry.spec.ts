import { describe, expect, it } from 'vitest';

import { SystemErrorCodes } from '../../libs/common/src/exception/error-domains/system-errors.domain';
import { isValidErrorCode, validateRegistry } from '../../libs/common/src/exception/error-registry';

describe('error registry', () => {
  it('passes its own validation (no duplicate codes across domains)', () => {
    expect(() => validateRegistry()).not.toThrow();
  });

  it('recognises a registered error code', () => {
    const knownCode = Object.keys(SystemErrorCodes)[0];

    expect(knownCode).toBeDefined();
    expect(isValidErrorCode(knownCode)).toBe(true);
  });

  it('rejects an unknown error code', () => {
    expect(isValidErrorCode('__not_a_real_error_code__')).toBe(false);
  });
});
