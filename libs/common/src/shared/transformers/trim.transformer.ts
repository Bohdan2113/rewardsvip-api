import { TransformFnParams } from 'class-transformer';

export function trimTransformer(params: TransformFnParams): string | string[] | null {
  if (params.value == null) {
    return null;
  }

  if (Array.isArray(params.value)) {
    return params.value.map((item) => (typeof item === 'string' ? item.trim() : item));
  }

  return typeof params.value === 'string' ? params.value.trim() : params.value;
}
