import { Prisma, RaffleStatus, RaffleTypes } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsOptional, ValidateNested } from 'class-validator';
import { Decimal } from '../../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { RaffleWinTicketResponse } from './win-tickets-raffle-user.response';

export class StoreRaffleAllPublicResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'summer-giveaway-2025' })
  @Expose()
  public readonly slug!: string;

  @ApiProperty({ example: 'Summer Giveaway 2025' })
  @Expose()
  public readonly name!: string;

  @ApiProperty({ example: null, required: false, nullable: true })
  @Expose()
  public readonly description!: string | null;

  @ApiProperty({
    description: 'Cost per entry as a decimal string',
    example: '2.50',
  })
  @Expose()
  public readonly entryCost!: string;

  @ApiProperty({ example: 1000, required: false, nullable: true })
  @Expose()
  public readonly maxEntries!: number | null;

  @ApiProperty({ example: 5, required: false, nullable: true })
  @Expose()
  public readonly maxEntriesPerUser!: number | null;

  @ApiProperty({ example: 5, required: false, nullable: true })
  @Expose()
  public readonly minEntriesLevel!: number | null;

  @ApiProperty({ example: 1 })
  @Expose()
  public readonly winnersQuantity!: number;

  @ApiProperty({ enum: RaffleStatus })
  @Expose()
  public readonly status!: RaffleStatus;

  @ApiProperty({ enum: RaffleTypes })
  @Expose()
  public readonly type!: RaffleTypes;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  public readonly startAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  public readonly endAt!: Date;

  @ApiProperty({ type: 'boolean' })
  @Expose()
  public readonly hidePrize!: boolean;

  @ApiProperty({ type: 'number', format: 'date-time' })
  @Expose()
  public readonly entries!: number;

  @ApiProperty({
    description: 'The tickets awarded as prizes',
    type: () => RaffleWinTicketResponse,
    isArray: true,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => RaffleWinTicketResponse)
  @Expose()
  public readonly winTickets!: RaffleWinTicketResponse[];

  @ApiProperty({ type: 'string' })
  @Expose()
  public readonly raffleImage!: string | null;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: true })
  @Type(() => String)
  @Expose()
  public readonly additionalGemsEntryCost!: Decimal | null;

  @ApiProperty({ type: 'array', required: true, nullable: false })
  @Expose()
  public readonly rules!: string[];

  static prismaSelect() {
    return {
      id: true,
      slug: true,
      storeId: true,
      ownerId: true,
      name: true,
      description: true,
      hidePrize: true,
      entryCost: true,
      maxEntries: true,
      maxEntriesPerUser: true,
      minEntriesLevel: true,
      winnersQuantity: true,
      status: true,
      startAt: true,
      endAt: true,
      raffleImage: true,
      type: true,
      additionalGemsEntryCost: true,
      rules: true,
      raffleTicket: {
        where: { isWinner: true },
        select: RaffleWinTicketResponse.prismaSelect(),
      },
      _count: {
        select: { raffleTicket: true },
      },
    } satisfies Prisma.StoreRaffleSelect;
  }
}
