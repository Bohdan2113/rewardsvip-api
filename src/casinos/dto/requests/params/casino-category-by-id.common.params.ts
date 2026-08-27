import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class CasinoCategoryByIdCommonParams {
  @ApiProperty({ type: 'string', format: 'uuid', required: true })
  @IsUUID('all')
  @Type(() => String)
  public readonly categoryId!: string;
}
