import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ChallengeType, CheckType } from '@app/common/prisma/.generated/enums';

export class FindTemplateCommonQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', enum: CheckType, isArray: true, required: false, nullable: false })
  @IsEnum(CheckType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly checkType?: CheckType[];

  @ApiProperty({ type: 'string', enum: ChallengeType, isArray: true, required: false, nullable: false })
  @IsEnum(ChallengeType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly type?: ChallengeType[];
}
