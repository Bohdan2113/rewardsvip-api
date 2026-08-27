import { applyDecorators, ClassSerializerContextOptions, HttpCode, HttpStatus, SerializeOptions } from '@nestjs/common';
import { ApiConsumes, ApiExtraModels, ApiOkResponse } from '@nestjs/swagger';
import { ClassConstructor } from 'class-transformer';
import { PaginatedResponseShape } from '../dto/response/paginated.response';

type IsPaginated<T> = T extends PaginatedResponseShape<any> ? true : false;
type ValidateArrayFlag<T, A extends boolean> = IsPaginated<T> extends true ? never : A;

/**
 * @example
 * TransformResponse(UserCommonResponse) => DTO
 * TransformResponse(UserCommonResponse, true) => DTO[]
 * TransformResponse(PaginatedResponse(UserCommonResponse)) => { data: DTO[], total: number }
 */
export function TransformResponse<T, A extends boolean = false>(
  type: ClassConstructor<T>,
  isArray?: ValidateArrayFlag<T, A>,
  options?: Omit<ClassSerializerContextOptions, 'type'>,
) {
  return applyDecorators(
    HttpCode(HttpStatus.OK),
    ApiExtraModels(type),
    ApiOkResponse({ type, isArray }),
    ApiConsumes('application/json', 'multipart/form-data'),
    SerializeOptions({ type, strategy: 'excludeAll', excludeExtraneousValues: true, ...options }),
  );
}
