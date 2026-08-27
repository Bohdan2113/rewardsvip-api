import { Prisma, RaffleStatus, RaffleTypes } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { StoreAdminResponse } from 'src/stores/dto/store-manage/responses/find-stores.admin.response';
import { Decimal } from '../../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { UserMinimalResponse } from '../../../../auth/dto/responses/user.minimal.response';
import { StoreProductShortResponse } from '../../../../stores/dto/product/responses/find-products-system.user.response';

export class StoreRaffleAdminResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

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
    type: () => StoreProductShortResponse,
  })
  @Type(() => StoreProductShortResponse)
  @Expose()
  public readonly prize!: StoreProductShortResponse | null;

  @ApiProperty({
    description: 'The store where that prize settle',
    type: () => StoreAdminResponse,
  })
  @Type(() => StoreAdminResponse)
  @Expose()
  public readonly store!: StoreAdminResponse;

  @ApiProperty({
    description: 'User who owns this raffle, if any',
    type: () => UserMinimalResponse,
    required: false,
    nullable: true,
  })
  @Type(() => UserMinimalResponse)
  @Expose()
  public readonly owner!: UserMinimalResponse | null;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @Expose()
  @Type(() => Boolean)
  public readonly autoRecreate!: boolean;

  @ApiProperty({ type: 'boolean' })
  @Expose()
  public readonly hidePrize!: boolean;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'number', format: 'date-time' })
  @Expose()
  public readonly entries!: number;

  @ApiProperty({ type: 'string' })
  @Expose()
  public readonly raffleImage!: string | null;

  @ApiProperty({ enum: RaffleTypes })
  @Expose()
  public readonly type!: RaffleTypes;

  @ApiProperty({ type: 'array', required: true, nullable: false })
  @Expose()
  public readonly rules!: string[];

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: true })
  @Type(() => String)
  @Expose()
  public readonly additionalGemsEntryCost!: Decimal | null;

  static prismaSelect() {
    return {
      id: true,
      slug: true,
      name: true,
      entryCost: true,
      maxEntries: true,
      maxEntriesPerUser: true,
      minEntriesLevel: true,
      winnersQuantity: true,
      description: true,
      autoRecreate: true,
      hidePrize: true,
      status: true,
      startAt: true,
      endAt: true,
      createdAt: true,
      updatedAt: true,
      raffleImage: true,
      type: true,
      additionalGemsEntryCost: true,
      rules: true,
      prize: {
        select: StoreProductShortResponse.prismaSelect(),
      },
      store: {
        select: StoreAdminResponse.prismaSelect(),
      },
      owner: {
        select: UserMinimalResponse.prismaSelect(),
      },
      _count: {
        select: { raffleTicket: true },
      },
    } satisfies Prisma.StoreRaffleSelect;
  }
}
