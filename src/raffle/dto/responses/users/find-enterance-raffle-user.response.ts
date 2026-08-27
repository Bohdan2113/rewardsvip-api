import { PrismaService } from '@app/common';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsInt, IsString, IsUrl } from 'class-validator';
import { Prisma } from '../../../../../libs/common/src/prisma/.generated/client';

export class RaffleTicketUserEntriesResponse {
  @ApiProperty()
  @IsString()
  @Expose()
  public readonly username!: string;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, minimum: 0 })
  @Expose()
  @Type(() => String)
  public readonly experiencePoints!: Decimal;

  @ApiProperty({ type: 'integer', required: true, nullable: false, minimum: 1 })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly experienceLevel!: number;

  @ApiProperty()
  @IsUrl()
  @Expose()
  public readonly avatarUrl!: string | null;

  @ApiProperty({ type: 'number', format: 'date-time' })
  @Expose()
  public readonly entries!: number;

  @ApiProperty({ type: [Number] })
  @Expose()
  @Type(() => Number)
  public readonly ticketNumbers!: number[];

  static prismaSelect(raffleWhere?: Prisma.StoreRaffleWhereInput) {
    const _count = raffleWhere
      ? { select: { raffleTickets: { where: { raffle: raffleWhere } } } }
      : { select: { raffleTickets: true } };

    const raffleTickets = raffleWhere
      ? {
          where: { raffle: raffleWhere },
          orderBy: { ticketNumber: 'asc' as const },
          select: { ticketNumber: true },
        }
      : {
          orderBy: { ticketNumber: 'asc' as const },
          select: { ticketNumber: true },
        };

    return {
      username: true,
      avatarUrl: true,
      experienceLevel: true,
      experiencePoints: true,
      raffleTickets,
      _count,
    } satisfies Prisma.Args<PrismaService['$']['user'], 'findUnique'>['select'];
  }
}
