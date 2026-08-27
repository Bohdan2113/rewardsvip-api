import { Prisma, ProviderEnum, UserRole } from '@app/common/prisma/.generated/client';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export enum FindUsersAdminQuerySort {
  'ID' = 'ID',
  'EMAIL' = 'EMAIL',
  'USERNAME' = 'USERNAME',
  'CREATED_AT' = 'CREATED_AT',
  'ADMIN_GRANTED_AT' = 'ADMIN_GRANTED_AT',
}

export class FindUsersAdminQuery extends PaginatedQuery {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];

  @ApiProperty({ enum: ProviderEnum, isArray: true, required: false, nullable: false })
  @IsEnum(ProviderEnum, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly providers?: ProviderEnum[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly casinos?: string[];

  @ApiProperty({ enum: UserRole, isArray: true, required: false, nullable: false })
  @IsEnum(UserRole, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly roles?: UserRole[];

  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isDeleted?: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly multiAccountsDetected?: boolean;

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindUsersAdminQuerySort,
    required: false,
    nullable: false,
    default: FindUsersAdminQuerySort.CREATED_AT,
  })
  @IsEnum(FindUsersAdminQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindUsersAdminQuerySort = FindUsersAdminQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
