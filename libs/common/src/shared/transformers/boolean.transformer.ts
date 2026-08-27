import { TransformFnParams } from 'class-transformer';

export function booleanTransformer(params: TransformFnParams): boolean {
  return !/^(false|0)$/i.test(String(params.value)) && !!params.value;
}
