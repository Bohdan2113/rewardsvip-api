import { Prisma, RaffleStatus, RaffleTypes } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsOptional, ValidateNested } from 'class-validator';
import { Decimal } from '../../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { StoreProductMinimalResponse } from '../../../../stores/dto/responses/store-product.minimal.response';
import { RaffleWinTicketResponse } from './win-tickets-raffle-user.response';

export class StoreRaffleUserResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 1 })
  @Expose()
  public readonly prizeId!: string;

  @ApiProperty({ example: 'summer-giveaway-2025' })
  @Expose()
  public readonly slug!: string;

  @ApiProperty({ example: 'Summer Giveaway 2025' })
  @Expose()
  public readonly name!: string;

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

  @ApiProperty({ example: null, required: false, nullable: true })
  @Expose()
  public readonly description!: string | null;

  @ApiProperty({ enum: RaffleStatus })
  @Expose()
  public readonly status!: RaffleStatus;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  public readonly startAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  public readonly endAt!: Date;

  @ApiProperty({
    description: 'The product awarded as the prize',
    type: () => StoreProductMinimalResponse,
  })
  @Type(() => StoreProductMinimalResponse)
  @Expose()
  public readonly prize?: StoreProductMinimalResponse;

  @ApiProperty({
    description: 'The tickets awarded as prizes',
    type: () => RaffleWinTicketResponse,
    isArray: true,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => RaffleWinTicketResponse)
  @Expose()
  public readonly winTickets?: RaffleWinTicketResponse[];

  @ApiProperty({ type: 'boolean' })
  @Expose()
  public readonly hidePrize!: boolean;

  @ApiProperty({ type: 'number', format: 'date-time' })
  @Expose()
  public readonly entries?: number;

  @ApiProperty({ type: 'string' })
  @Expose()
  public readonly raffleImage!: string | null;

  @ApiProperty({ enum: RaffleTypes })
  @Expose()
  public readonly type!: RaffleTypes;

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
      name: true,
      entryCost: true,
      prizeId: true,
      maxEntries: true,
      maxEntriesPerUser: true,
      minEntriesLevel: true,
      winnersQuantity: true,
      description: true,
      hidePrize: true,
      status: true,
      startAt: true,
      raffleImage: true,
      type: true,
      endAt: true,
      additionalGemsEntryCost: true,
      rules: true,
      prize: { select: StoreProductMinimalResponse.prismaSelect() },
      _count: { select: { raffleTicket: true } },
    } satisfies Prisma.StoreRaffleSelect;
  }
}
