import { PrismaService } from '@app/common';
import { NotificationEmailedType } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class NotificationUnsubscribeUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ enum: NotificationEmailedType, required: true, nullable: false })
  @Expose()
  public readonly type!: NotificationEmailedType;

  static prismaSelect() {
    return {
      id: true,
      type: true,
    } satisfies Prisma.Args<PrismaService['$']['notificationUnsubscribe'], 'findUnique'>['select'];
  }
}
