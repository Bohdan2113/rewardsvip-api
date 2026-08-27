import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsUUID } from 'class-validator';
import { OfferPaginationQuery } from './offer.query';

export abstract class OfferPaginationAdminQuery extends OfferPaginationQuery {
  @ApiProperty({
    example: 1,
    required: false,
  })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly creatorId?: string;
}
