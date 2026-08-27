import { OfferPosition, OfferStatus } from '@app/common/prisma/.generated/enums';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export abstract class OfferPaginationQuery extends PaginatedQuery {
  // @ApiProperty({
  //   description: 'Filter by platform name',
  //   required: false,
  //   example: 'Stake',
  // })
  // @IsOptional()
  // @IsString()
  // @Type(() => String)
  // public readonly platformName?: string;

  @ApiProperty({
    description: 'Offer position',
    required: false,
    example: 'TOP',
    enum: OfferPosition,
  })
  @IsOptional()
  @IsEnum(OfferPosition)
  @Type(() => String)
  public readonly position?: OfferPosition;

  @ApiProperty({ enum: OfferStatus, isArray: true, required: false, nullable: false })
  @IsEnum(OfferStatus, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly statuses?: OfferStatus[];
}
