import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma, SupportTicketPriority } from '../../../../libs/common/src/prisma/.generated/client';
import { UserMinimalResponse } from '../../../auth/dto/responses/user.minimal.response';
import { SupportTicketUserResponse } from './support-ticket.user.response';

export class SupportTicketCreatorResponse extends SupportTicketUserResponse {
  @ApiProperty({ enum: SupportTicketPriority, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly priority!: SupportTicketPriority;

  @ApiProperty({ type: 'string', isArray: true, required: true, nullable: true })
  @IsString({ each: true })
  @Expose()
  @Type(() => String)
  public readonly notes!: string[] | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly userId!: string;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: false })
  @IsOptional()
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly user!: UserMinimalResponse;

  static prismaSelect() {
    return {
      ...SupportTicketUserResponse.prismaSelect(),

      priority: true,
      notes: true,
      userId: true,
      user: { select: UserMinimalResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['supportTicket'], 'findUnique'>['select'];
  }
}
