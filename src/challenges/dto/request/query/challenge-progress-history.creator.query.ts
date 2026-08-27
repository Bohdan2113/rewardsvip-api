import {
  ChallengeStatus,
  ChallengeType,
  StoreChallengeType,
  CashRewardPaymentStatus,
} from '@app/common/prisma/.generated/enums';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export class ChallengeProgressHistoryCreatorQuery extends PaginatedQuery {
  @ApiProperty({ enum: ChallengeType, isArray: true, required: false, nullable: false })
  @IsEnum(ChallengeType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly types?: ChallengeType[];

  @ApiProperty({
    isArray: true,
    required: false,
    nullable: false,
    enum: StoreChallengeType,
  })
  @IsEnum(StoreChallengeType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly challengeTypes?: StoreChallengeType[];

  @ApiProperty({
    type: 'string',
    example: ChallengeStatus.COMPLETED,
    required: false,
    nullable: false,
    enum: StoreChallengeType,
  })
  @IsEnum(ChallengeStatus, { each: true })
  @IsOptional()
  @Type(() => String)
  public readonly status?: ChallengeStatus;

  @ApiProperty({ enum: CashRewardPaymentStatus, isArray: true, required: false, nullable: false })
  @IsEnum(CashRewardPaymentStatus, { each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly statusesPayment?: CashRewardPaymentStatus[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;
}
