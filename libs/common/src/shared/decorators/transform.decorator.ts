import { applyDecorators } from '@nestjs/common';
import { Transform, TransformFnParams } from 'class-transformer';

export const TypedTransform = <T>(fn: (params: Omit<TransformFnParams, 'obj'> & { obj: T }) => any) => {
  return applyDecorators(Transform(fn));
};
