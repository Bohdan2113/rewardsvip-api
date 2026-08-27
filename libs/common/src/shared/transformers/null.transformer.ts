import { TransformFnParams } from 'class-transformer';

export function nullTransformer<T = any>(type: Function) {
  return function (params: TransformFnParams): T | null {
    return params.value === null || params.value === '' ? null : type(params.value);
  };
}
