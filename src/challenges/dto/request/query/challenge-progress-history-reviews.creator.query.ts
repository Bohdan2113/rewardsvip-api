import { ChallengeStatus, ChallengeType, StoreChallengeType } from '@app/common/prisma/.generated/enums';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export class ChallengeProgressHistoryReviewsCreatorQuery extends PaginatedQuery {
  @ApiProperty({ enum: ChallengeStatus, isArray: true, required: false, nullable: false })
  @IsEnum(ChallengeStatus, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly statuses?: ChallengeStatus[];

  @ApiProperty({ enum: ChallengeType, isArray: true, required: false, nullable: false })
  @IsEnum(ChallengeType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly types?: ChallengeType[];

  @ApiProperty({ isArray: true, required: false, nullable: false, enum: StoreChallengeType })
  @IsEnum(StoreChallengeType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly challengeTypes?: StoreChallengeType[];

  @ApiProperty({ isArray: true, required: false, nullable: false, type: 'string', format: 'uuid' })
  @IsUUID('all', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly challengeIds?: string[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;
}
