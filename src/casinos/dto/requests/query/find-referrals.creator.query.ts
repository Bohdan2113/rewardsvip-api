import { Prisma } from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { SubscriptionReferralStatus } from '../../../../../libs/common/src/prisma/.generated/enums';

export enum FindReferralsCreatorQuerySort {
  'CREATED_AT' = 'CREATED_AT',
  'UPDATED_AT' = 'UPDATED_AT',
  'USERNAME' = 'USERNAME',
  'STATUS' = 'STATUS',
}

export class FindReferralsCreatorQuery extends PaginatedQuery {
  @ApiProperty({ enum: SubscriptionReferralStatus, isArray: true, required: false, nullable: false })
  @IsEnum(SubscriptionReferralStatus, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly statuses?: SubscriptionReferralStatus[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly casinos?: string[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindReferralsCreatorQuerySort,
    required: false,
    nullable: false,
    default: FindReferralsCreatorQuerySort.CREATED_AT,
  })
  @IsEnum(FindReferralsCreatorQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindReferralsCreatorQuerySort = FindReferralsCreatorQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
