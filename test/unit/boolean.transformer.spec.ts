import { TransformFnParams } from 'class-transformer';
import { describe, expect, it } from 'vitest';

import { booleanTransformer } from '../../libs/common/src/shared/transformers/boolean.transformer';

const params = (value: unknown): TransformFnParams => ({ value }) as TransformFnParams;

describe('booleanTransformer', () => {
  it('treats "false"/"0" (any case) and falsy values as false', () => {
    expect(booleanTransformer(params('false'))).toBe(false);
    expect(booleanTransformer(params('FALSE'))).toBe(false);
    expect(booleanTransformer(params('0'))).toBe(false);
    expect(booleanTransformer(params(false))).toBe(false);
    expect(booleanTransformer(params(0))).toBe(false);
    expect(booleanTransformer(params(''))).toBe(false);
    expect(booleanTransformer(params(undefined))).toBe(false);
    expect(booleanTransformer(params(null))).toBe(false);
  });

  it('treats truthy values other than "false"/"0" as true', () => {
    expect(booleanTransformer(params('true'))).toBe(true);
    expect(booleanTransformer(params(true))).toBe(true);
    expect(booleanTransformer(params('1'))).toBe(true);
    expect(booleanTransformer(params(1))).toBe(true);
    expect(booleanTransformer(params('yes'))).toBe(true);
  });
});
