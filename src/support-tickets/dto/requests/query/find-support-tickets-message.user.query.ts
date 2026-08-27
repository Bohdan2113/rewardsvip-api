import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';
import { Prisma } from '../../../../../libs/common/src/prisma/.generated/client';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';

export enum FindSupportTicketsMessagesUserQuerySort {
  'ID' = 'ID',
  'CREATED_AT' = 'CREATED_AT',
}

export class FindSupportTicketsMessagesUserQuery {
  @ApiProperty({ type: 'string', format: 'uuid', required: false, nullable: false })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly cursorMessageId?: string;

  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isRead?: boolean;

  @ApiProperty({ type: 'integer', required: false, nullable: false, default: 100 })
  @Max(100)
  @Min(0)
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  public readonly take: number = 100;

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindSupportTicketsMessagesUserQuerySort,
    required: false,
    nullable: false,
    default: FindSupportTicketsMessagesUserQuerySort.CREATED_AT,
  })
  @IsEnum(FindSupportTicketsMessagesUserQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindSupportTicketsMessagesUserQuerySort = FindSupportTicketsMessagesUserQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, nullable: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
