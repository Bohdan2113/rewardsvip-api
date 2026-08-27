import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { Prisma } from '../../../../../libs/common/src/prisma/.generated/client';
import { SupportTicketStatus, SupportTicketType } from '../../../../../libs/common/src/prisma/.generated/enums';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';
import { FindUsersAdminQuerySort } from '../../../../users/dto/requests/query/find-users.admin.query';

export enum FindSupportTicketsUserQuerySort {
  'ID' = 'ID',
  'TITLE' = 'TITLE',
  'STATUS' = 'STATUS',
  'USERNAME' = 'USERNAME',
  'CREATED_AT' = 'CREATED_AT',
  'UPDATED_AT' = 'UPDATED_AT',
}

export class FindSupportTicketsUserQuery extends PaginatedQuery {
  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isRead?: boolean;

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly creatorIds?: string[];

  @ApiProperty({ enum: SupportTicketType, isArray: true, required: false, nullable: false })
  @IsEnum(SupportTicketType, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly types?: SupportTicketType[];

  @ApiProperty({ enum: SupportTicketStatus, isArray: true, required: false, nullable: false })
  @IsEnum(SupportTicketStatus, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly statuses?: SupportTicketStatus[];

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindSupportTicketsUserQuerySort,
    required: false,
    nullable: false,
    default: FindSupportTicketsUserQuerySort.CREATED_AT,
  })
  @IsEnum(FindUsersAdminQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindSupportTicketsUserQuerySort = FindSupportTicketsUserQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
