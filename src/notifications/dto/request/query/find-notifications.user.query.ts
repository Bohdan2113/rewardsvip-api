import { Prisma } from '@app/common/prisma/.generated/client';
import { NotificationStatus, NotificationType } from '@app/common/prisma/.generated/enums';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsDate, IsEnum, IsOptional, IsString } from 'class-validator';

export enum FindNotificationsUserQuerySort {
  'CREATED_AT' = 'CREATED_AT',
  'TYPE' = 'TYPE',
}

export class FindNotificationsUserQuery extends PaginatedQuery {
  @ApiProperty({ enum: NotificationType, isArray: true, required: false })
  @IsEnum(NotificationType, { each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly types?: NotificationType[];

  @ApiProperty({ enum: NotificationStatus, isArray: true, required: false })
  @IsEnum(NotificationStatus, { each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly statuses?: NotificationStatus[];

  @ApiProperty({ type: 'string', format: 'date-time', required: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly dateFrom?: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly dateTo?: Date;

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly search?: string;

  @ApiProperty({
    enum: FindNotificationsUserQuerySort,
    required: false,
    nullable: false,
    default: FindNotificationsUserQuerySort.CREATED_AT,
  })
  @IsEnum(FindNotificationsUserQuerySort)
  @IsOptional()
  @Type(() => String)
  public readonly sort: FindNotificationsUserQuerySort = FindNotificationsUserQuerySort.CREATED_AT;

  @ApiProperty({ enum: Prisma.SortOrder, required: false, default: Prisma.SortOrder.desc })
  @IsEnum(Prisma.SortOrder)
  @IsOptional()
  @Type(() => String)
  public readonly sortOrder: Prisma.SortOrder = Prisma.SortOrder.desc;
}
