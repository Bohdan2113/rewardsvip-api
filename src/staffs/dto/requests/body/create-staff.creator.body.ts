import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsUUID } from 'class-validator';
import { StaffPermission } from '../../../../../libs/common/src/prisma/.generated/enums';

export class CreateStaffCreatorBody {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly memberId!: string;

  @ApiProperty({ enum: StaffPermission, isArray: true, required: true, nullable: false })
  @IsEnum(StaffPermission, { each: true })
  @Type(() => String)
  public readonly permissions!: StaffPermission[];
}
