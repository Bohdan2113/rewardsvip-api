import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';
import { StaffPermission, StaffStatus } from '../../../../../libs/common/src/prisma/.generated/client';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';

export class UpdateStaffCreatorBody {
  @ApiProperty({ enum: StaffPermission, isArray: true, required: false, nullable: false })
  @IsEnum(StaffPermission, { each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly permissions?: StaffPermission[];

  @ApiProperty({ enum: StaffStatus, required: false, nullable: false })
  @IsEnum(StaffStatus)
  @IsOptional()
  @Type(() => String)
  public readonly status?: StaffStatus;
}
