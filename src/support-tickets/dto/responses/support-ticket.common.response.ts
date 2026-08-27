import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma, SupportTicketStatus, SupportTicketType } from '../../../../libs/common/src/prisma/.generated/client';

export class SupportTicketCommonResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly title!: string;

  @ApiProperty({ enum: SupportTicketType, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly type!: SupportTicketType;

  @ApiProperty({ enum: SupportTicketStatus, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly status!: SupportTicketStatus;

  static prismaSelect() {
    return {
      id: true,
      title: true,
      type: true,
      status: true,
    } satisfies Prisma.Args<PrismaService['$']['supportTicket'], 'findUnique'>['select'];
  }
}
