import { Prisma, RaffleStatus, RaffleTypes } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { StoreUsersShortResponse } from 'src/stores/dto/store-manage/responses/find-store-short.user.response';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';

export class RaffleUserShortResponse {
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

  @ApiProperty({ enum: RaffleStatus })
  @Expose()
  public readonly status!: RaffleStatus;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  public readonly endAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  public readonly createdAt!: Date;

  @ApiProperty({ example: 1000, required: false, nullable: true })
  @Expose()
  public readonly maxEntries!: number | null;

  @ApiProperty({ example: 5, required: false, nullable: true })
  @Expose()
  public readonly maxEntriesPerUser!: number | null;

  @ApiProperty({ example: 5, required: false, nullable: true })
  @Expose()
  public readonly minEntriesLevel!: number | null;

  @ApiProperty({ type: 'string' })
  @Expose()
  public readonly raffleImage!: string | null;

  @ApiProperty({ example: null, required: false, nullable: true })
  @Expose()
  public readonly description!: string | null;

  @ApiProperty({ example: 1 })
  @Expose()
  public readonly winnersQuantity!: number;

  @ApiProperty({
    description: 'The product awarded as the prize',
    type: () => StoreUsersShortResponse,
  })
  @Type(() => StoreUsersShortResponse)
  @Expose()
  public readonly store?: StoreUsersShortResponse;

  @ApiProperty({ enum: RaffleTypes })
  @Expose()
  public readonly type!: RaffleTypes;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: true })
  @Type(() => String)
  @Expose()
  public readonly additionalGemsEntryCost!: Decimal | null;

  @ApiProperty({ type: 'string', isArray: true })
  @Expose()
  public readonly rules!: string[];

  static prismaSelect() {
    return {
      id: true,
      slug: true,
      description: true,
      raffleImage: true,
      name: true,
      createdAt: true,
      entryCost: true,
      maxEntries: true,
      maxEntriesPerUser: true,
      minEntriesLevel: true,
      winnersQuantity: true,
      status: true,
      startAt: true,
      endAt: true,
      type: true,
      rules: true,
      additionalGemsEntryCost: true,
      store: {
        select: StoreUsersShortResponse.prismaSelect(),
      },
    } satisfies Prisma.StoreRaffleSelect;
  }
}
