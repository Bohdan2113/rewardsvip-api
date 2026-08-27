import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { LeaderboardRecordPublicResponse } from 'src/leaderboards/dto/responses/leaderboard-record.public.response';
import { CasinoWagerCreatorResponse } from '../../../casinos/dto/responses/casino-wager.creator.response';
import { UserChallengeProgressReviewResponse } from '../../../challenges/dto/response/user-challenge-progress-review.response';
import { InventoryItemUserResponse } from '../../../inventories/dto/responses/inventory-item.user.response';
import { LootboxOpenHistoryUserResponse } from '../../../lootboxes/dto/responses/lootbox-open-history.user.response';
import { OrderUserResponse } from '../../../orders/dto/responses/order.user.response';
import { StoreRaffleUserResponse } from '../../../raffle/dto/responses/users/find-raffle.user.response';
import { TransactionMinimalResponse } from './transaction.minimal.response';

export class TransactionUserResponse extends TransactionMinimalResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: true })
  @Expose()
  @Type(() => Number)
  public readonly orderId!: string | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly raffleId!: string | null;

  @ApiProperty({ type: () => StoreRaffleUserResponse, required: true, nullable: true })
  @Expose()
  @Type(() => StoreRaffleUserResponse)
  public readonly raffle!: StoreRaffleUserResponse | null;

  @ApiProperty({ type: () => OrderUserResponse, required: true, nullable: true })
  @Expose()
  @Type(() => OrderUserResponse)
  public readonly order!: OrderUserResponse | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly casinoWagerId!: string | null;

  @ApiProperty({ type: () => CasinoWagerCreatorResponse, required: true, nullable: true })
  @Expose()
  @Type(() => CasinoWagerCreatorResponse)
  public readonly casinoWager!: CasinoWagerCreatorResponse | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly leaderboardRecordId!: string | null;

  @ApiProperty({ type: () => LeaderboardRecordPublicResponse, required: true, nullable: true })
  @Expose()
  @Type(() => LeaderboardRecordPublicResponse)
  public readonly leaderboardRecord!: LeaderboardRecordPublicResponse | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly userChallengeProgressId!: string | null;

  @ApiProperty({ type: () => UserChallengeProgressReviewResponse, required: true, nullable: true })
  @Expose()
  @Type(() => UserChallengeProgressReviewResponse)
  public readonly userChallengeProgress!: UserChallengeProgressReviewResponse | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly inventoryItemId!: string | null;

  @ApiProperty({ type: () => InventoryItemUserResponse, required: true, nullable: true })
  @Expose()
  @Type(() => InventoryItemUserResponse)
  public readonly inventoryItem!: InventoryItemUserResponse | null;

  @ApiProperty({ type: () => LootboxOpenHistoryUserResponse, required: true, nullable: true })
  @Expose()
  @Type(() => LootboxOpenHistoryUserResponse)
  public readonly lootboxOpenHistory!: LootboxOpenHistoryUserResponse | null;

  @ApiProperty({ type: () => TransactionMinimalResponse, required: true, nullable: true })
  @Expose()
  @Type(() => TransactionMinimalResponse)
  public readonly originalTransaction!: TransactionMinimalResponse | null;

  @ApiProperty({ type: () => TransactionMinimalResponse, required: true, nullable: true })
  @Expose()
  @Type(() => TransactionMinimalResponse)
  public readonly rollbackTransaction!: TransactionMinimalResponse | null;

  static prismaSelect() {
    return {
      ...TransactionMinimalResponse.prismaSelect(),

      orderId: true,
      raffleId: true,
      raffle: { select: StoreRaffleUserResponse.prismaSelect() },
      order: { select: OrderUserResponse.prismaSelect() },
      casinoWagerId: true,
      casinoWager: { select: CasinoWagerCreatorResponse.prismaSelect() },
      leaderboardRecordId: true,
      leaderboardRecord: { select: LeaderboardRecordPublicResponse.prismaSelect() },
      userChallengeProgressId: true,
      userChallengeProgress: { select: UserChallengeProgressReviewResponse.prismaSelect() },
      inventoryItemId: true,
      inventoryItem: { select: InventoryItemUserResponse.prismaSelect() },
      lootboxOpenHistory: { select: LootboxOpenHistoryUserResponse.prismaSelect(crypto.randomUUID()) },
      originalTransaction: { select: TransactionMinimalResponse.prismaSelect() },
      rollbackTransaction: { select: TransactionMinimalResponse.prismaSelect() },
    } satisfies Prisma.TransactionSelect;
  }
}
