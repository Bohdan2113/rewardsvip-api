import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { FindCreatorsPublicQuery } from 'src/creators/dto/requests/query/find-creators.public.query';

export enum FindCreatorsAdminQuerySort {
  'ID' = 'ID',
  'EMAIL' = 'EMAIL',
  'USERNAME' = 'USERNAME',
  'CREATED_AT' = 'CREATED_AT',
  'UPDATED_AT' = 'UPDATED_AT',
  'TOKENS_EARNS' = 'TOKENS_EARNS',
  'SUBSCRIPTIONS' = 'SUBSCRIPTIONS',
  'CASINOS_WAGERS' = 'CASINOS_WAGERS',
}

export class FindCreatorsAdminQuery extends OmitType(FindCreatorsPublicQuery, ['sort'] as const) {
  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly maintanceMode?: boolean;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isApproved?: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isDeleted?: boolean;

  @ApiProperty({
    enum: FindCreatorsAdminQuerySort,
    required: false,
    nullable: false,
    default: FindCreatorsAdminQuerySort.CREATED_AT,
  })
  @IsEnum(FindCreatorsAdminQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindCreatorsAdminQuerySort = FindCreatorsAdminQuerySort.CREATED_AT;
}
