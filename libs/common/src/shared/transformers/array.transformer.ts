import { TransformFnParams } from 'class-transformer';

export function arrayTransformer<T = any>(params: TransformFnParams): Array<T> | undefined {
  return typeof params.value === 'undefined' || Array.isArray(params.value) ? params.value : [params.value];
}
