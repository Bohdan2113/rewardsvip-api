import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma, StaffPermission, StaffStatus } from '../../../../libs/common/src/prisma/.generated/client';
import { StaffCommonResponse } from './staff.common.response';

export class StaffCreatorResponse extends StaffCommonResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly lastLoginAt!: Date;

  @ApiProperty({ enum: StaffStatus, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly status!: StaffStatus;

  @ApiProperty({ enum: StaffPermission, isArray: true, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly permissions!: StaffPermission[];

  public static prismaSelect() {
    return {
      ...StaffCommonResponse.prismaSelect(),

      id: true,
      createdAt: true,
      updatedAt: true,
      lastLoginAt: true,
      status: true,
      permissions: true,
    } satisfies Prisma.Args<PrismaService['$']['staff'], 'findUnique'>['select'];
  }
}
