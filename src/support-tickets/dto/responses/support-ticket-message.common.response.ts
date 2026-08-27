import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsOptional } from 'class-validator';
import { UserMinimalResponse } from 'src/auth/dto/responses/user.minimal.response';
import { SupportTicketCommonResponse } from 'src/support-tickets/dto/responses/support-ticket.common.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma, SupportTicketMessageRole } from '../../../../libs/common/src/prisma/.generated/client';

export class SupportTicketMessageCommonResponse {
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

  @ApiProperty({ enum: SupportTicketMessageRole, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly role!: SupportTicketMessageRole;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly message!: string;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @IsOptional()
  @Type(() => String)
  public readonly imageUrl!: string | null;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: false })
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly sender!: UserMinimalResponse;

  @ApiProperty({ type: () => SupportTicketCommonResponse, required: true, nullable: false })
  @Expose()
  @Type(() => SupportTicketCommonResponse)
  public readonly ticket!: SupportTicketCommonResponse;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      role: true,
      message: true,
      imageUrl: true,
      sender: { select: UserMinimalResponse.prismaSelect() },
      ticket: { select: SupportTicketCommonResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['supportTicketMessage'], 'findUnique'>['select'];
  }
}
