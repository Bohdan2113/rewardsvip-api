import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { SupportTicketMessageCommonResponse } from './support-ticket-message.common.response';

export class SupportTicketMessageUserResponse extends SupportTicketMessageCommonResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly ticketId!: string;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @Expose()
  @Type(() => Boolean)
  public readonly isRead!: boolean;

  @ApiProperty({ type: () => SupportTicketMessageCommonResponse, required: false, nullable: true })
  @Expose()
  @Type(() => SupportTicketMessageCommonResponse)
  public readonly repliedMessage!: SupportTicketMessageCommonResponse | null;

  static prismaSelect() {
    return {
      ...SupportTicketMessageCommonResponse.prismaSelect(),

      ticketId: true,
      isRead: true,
      repliedMessage: { select: SupportTicketMessageCommonResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['supportTicketMessage'], 'findUnique'>['select'];
  }
}
