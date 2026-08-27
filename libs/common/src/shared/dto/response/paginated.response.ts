import { ApiProperty } from '@nestjs/swagger';
import { ClassConstructor, Expose, Type } from 'class-transformer';
import { IsArray, IsInt, ValidateNested } from 'class-validator';

export interface PaginatedResponseShape<T> {
  data: T[];
  total: number;
}

export function PaginatedResponse<T>(type: ClassConstructor<T>): ClassConstructor<PaginatedResponseShape<T>> {
  class PaginatedResponseClass implements PaginatedResponseShape<T> {
    @ApiProperty({ type, isArray: true, required: true, nullable: false })
    @IsArray()
    @Expose()
    @ValidateNested({ each: true })
    @Type(() => type)
    public readonly data!: T[];

    @ApiProperty({ type: 'integer', required: true, nullable: false })
    @IsInt()
    @Expose()
    @Type(() => Number)
    public readonly total!: number;
  }

  return Object.defineProperty(PaginatedResponseClass, 'name', { value: `${PaginatedResponse.name}:${type.name}` });
}
