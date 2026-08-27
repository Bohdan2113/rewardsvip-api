import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsOptional, IsUUID } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';
import { FindOrdersUserQuery } from './find-orders.user.query';

export class FindOrdersCreatorQuery extends FindOrdersUserQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly userIds?: string[];
}
