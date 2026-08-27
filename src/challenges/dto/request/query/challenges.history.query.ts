import { ApiProperty } from '@nestjs/swagger';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ChallengeType, TransactionType } from '@app/common/prisma/.generated/enums';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';

export class ChallengesHistoryQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', example: ChallengeType.LOGIN, required: false, nullable: false, enum: ChallengeType })
  @IsEnum(ChallengeType)
  @IsOptional()
  @Type(() => String)
  public readonly type?: ChallengeType;

  @ApiProperty({
    type: 'string',
    example: ChallengeType.LOGIN,
    required: false,
    nullable: false,
    enum: TransactionType,
  })
  @IsEnum(TransactionType)
  @IsOptional()
  @Type(() => String)
  public readonly transactionType?: TransactionType;
}
