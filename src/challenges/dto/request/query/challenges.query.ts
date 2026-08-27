import {
  ChallengeType,
  CheckType,
  StoreChallengeStatus,
  StoreChallengeType,
} from '@app/common/prisma/.generated/enums';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export class ChallengesCommonQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    type: 'string',
    example: StoreChallengeStatus.DRAFT,
    required: false,
    nullable: false,
    enum: StoreChallengeStatus,
  })
  @IsEnum(StoreChallengeStatus, { each: true })
  @IsOptional()
  @IsArray()
  @Transform(arrayTransformer)
  @Type(() => String)
  public readonly statuses?: StoreChallengeStatus[];

  @ApiProperty({ type: 'string', example: ChallengeType.LOGIN, required: false, nullable: false, enum: ChallengeType })
  @IsEnum(ChallengeType, { each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  @Type(() => String)
  public readonly types?: ChallengeType[];

  @ApiProperty({
    type: 'string',
    example: StoreChallengeType.BOUNTY,
    required: false,
    nullable: false,
    enum: StoreChallengeType,
  })
  @IsEnum(StoreChallengeType, { each: true })
  @IsOptional()
  @Type(() => String)
  public readonly challengeTypes?: StoreChallengeType[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly providerIds?: string[];

  @ApiProperty({ type: 'boolean', example: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isChain?: boolean;

  @ApiProperty({ type: 'string', enum: CheckType, isArray: true, required: false, nullable: false })
  @IsEnum(CheckType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly checkType?: CheckType[];
}
