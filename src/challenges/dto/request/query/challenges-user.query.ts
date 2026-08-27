import { ChallengeStatus, ChallengeType, StoreChallengeType } from '@app/common/prisma/.generated/enums';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export class ChallengesUserQuery extends PaginatedQuery {
  @ApiProperty({
    type: 'string',
    example: ChallengeType.LOGIN,
    isArray: true,
    required: false,
    nullable: false,
    enum: ChallengeType,
  })
  @IsEnum(ChallengeType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly types?: ChallengeType[];

  @ApiProperty({
    example: ChallengeStatus.IN_PROCESS,
    isArray: true,
    required: false,
    nullable: false,
    enum: ChallengeStatus,
  })
  @IsEnum(ChallengeStatus, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly progressStatus?: ChallengeStatus[];

  @ApiProperty({
    isArray: true,
    example: StoreChallengeType.BOUNTY,
    required: false,
    nullable: false,
    enum: StoreChallengeType,
  })
  @IsEnum(StoreChallengeType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly challengeType?: StoreChallengeType[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly providerIds?: string[];
}
