import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import {
  Prisma,
  SupportTicketPriority,
  SupportTicketStatus,
  SupportTicketType,
} from '../../../../../libs/common/src/prisma/.generated/client';
import { PaginatedQuery } from '../../../../../libs/common/src/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';

export enum FindSupportTicketsCreatorQuerySort {
  'ID' = 'ID',
  'TITLE' = 'TITLE',
  'STATUS' = 'STATUS',
  'USERNAME' = 'USERNAME',
  'PRIORITY' = 'PRIORITY',
  'CREATED_AT' = 'CREATED_AT',
  'UPDATED_AT' = 'UPDATED_AT',
}

export class FindSupportTicketsCreatorQuery extends PaginatedQuery {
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
  public readonly assignedStaffIds?: string[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly userIds?: string[];

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: true })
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

  @ApiProperty({ enum: SupportTicketPriority, isArray: true, required: false, nullable: false })
  @IsEnum(SupportTicketPriority, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly priorities?: SupportTicketPriority[];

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
    enum: FindSupportTicketsCreatorQuerySort,
    required: false,
    nullable: false,
    default: FindSupportTicketsCreatorQuerySort.CREATED_AT,
  })
  @IsEnum(FindSupportTicketsCreatorQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindSupportTicketsCreatorQuerySort = FindSupportTicketsCreatorQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
