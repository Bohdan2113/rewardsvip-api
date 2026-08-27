import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsDate, IsOptional, IsUUID } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export class FindLeaderboardsTopsCreatorQuery extends PaginatedQuery {
  @ApiProperty({
    type: 'string',
    format: 'date-time',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  public readonly fromDate?: Date;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    required: false,
    nullable: false,
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  public readonly toDate?: Date;

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly providerIds?: string[];
}
