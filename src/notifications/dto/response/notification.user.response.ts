import { PrismaService } from '@app/common';
import { NotificationStatus, NotificationType, ProviderEnum } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsObject } from 'class-validator';
import { ChallengeResponse } from 'src/challenges/dto/response/challenge.response';
import { UserChallengeProgressResponse } from 'src/challenges/dto/response/user-challenge-progress.response';
import { EventPublicResponse } from 'src/events/dto/responses/event.public.response';
import { OfferUserResponse } from 'src/exclusive-offers/dto/response/offer-user.response';
import { LeaderboardPublicResponse } from 'src/leaderboards/dto/responses/leaderboard.public.response';
import { LiveStreamPublicResponse } from 'src/live-streams/dto/responses/live-stream.public.response';
import { LootboxUserResponse } from 'src/lootboxes/dto/responses/lootbox.user.response';
import { RaffleUserShortResponse } from 'src/raffle/dto/responses/find-raffle-short.response';
import { StoreProductPublicResponse } from 'src/stores/dto/product/responses/find-products.user.response';
import { OrderMinimalResponse } from 'src/stores/dto/responses/order.minimal.response';
import { StoreUsersResponse } from 'src/stores/dto/store-manage/responses/find-store.user.response';
import { SubscriptionUserResponse } from 'src/subscriptions/dto/responses/subscription.user.response';
import { TransactionUserResponse } from 'src/transactions/dto/responses/transaction.user.response';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { UserMinimalResponse } from '../../../auth/dto/responses/user.minimal.response';

export class NotificationUserResponse {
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

  @ApiProperty({ enum: NotificationStatus, required: true, nullable: false })
  @Expose()
  public readonly status!: NotificationStatus;

  @ApiProperty({ enum: NotificationType, required: true, nullable: false })
  @Expose()
  public readonly type!: NotificationType;

  @ApiProperty({ enum: ProviderEnum, required: true, nullable: true })
  @Expose()
  public readonly provider!: ProviderEnum | null;

  @ApiProperty({ type: 'integer', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly message!: string | null;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: true })
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly user!: UserMinimalResponse | null;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: true })
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly creator!: UserMinimalResponse | null;

  @ApiProperty({ type: () => UserChallengeProgressResponse, required: true, nullable: true })
  @Expose()
  @Type(() => UserChallengeProgressResponse)
  public readonly challenge!: UserChallengeProgressResponse | null;

  @ApiProperty({ type: () => ChallengeResponse, required: false, nullable: true })
  @Expose()
  @Type(() => ChallengeResponse)
  public readonly storeChallenge!: ChallengeResponse | null;

  @ApiProperty({ type: () => LeaderboardPublicResponse, required: false, nullable: true })
  @Expose()
  @Type(() => LeaderboardPublicResponse)
  public readonly leaderboard!: LeaderboardPublicResponse | null;

  @ApiProperty({ type: () => RaffleUserShortResponse, required: false, nullable: true })
  @Expose()
  @Type(() => RaffleUserShortResponse)
  public readonly raffle!: RaffleUserShortResponse | null;

  @ApiProperty({ type: () => EventPublicResponse, required: false, nullable: true })
  @Expose()
  @Type(() => EventPublicResponse)
  public readonly event!: EventPublicResponse | null;

  @ApiProperty({ type: () => StoreUsersResponse, required: false, nullable: true })
  @Expose()
  @Type(() => StoreUsersResponse)
  public readonly store!: StoreUsersResponse | null;

  @ApiProperty({ type: () => StoreProductPublicResponse, required: false, nullable: true })
  @Expose()
  @Type(() => StoreProductPublicResponse)
  public readonly storeProduct!: StoreProductPublicResponse | null;

  @ApiProperty({ type: () => LootboxUserResponse, required: false, nullable: true })
  @Expose()
  @Type(() => LootboxUserResponse)
  public readonly lootbox!: LootboxUserResponse | null;

  @ApiProperty({ type: () => TransactionUserResponse, required: false, nullable: true })
  @Expose()
  @Type(() => TransactionUserResponse)
  public readonly transaction!: TransactionUserResponse | null;

  @ApiProperty({ type: () => SubscriptionUserResponse, required: false, nullable: true })
  @Expose()
  @Type(() => SubscriptionUserResponse)
  public readonly subscription!: SubscriptionUserResponse | null;

  @ApiProperty({ type: () => OrderMinimalResponse, required: false, nullable: true })
  @Expose()
  @Type(() => OrderMinimalResponse)
  public readonly order!: OrderMinimalResponse | null;

  @ApiProperty({ type: () => OfferUserResponse, required: false, nullable: true })
  @Expose()
  @Type(() => OfferUserResponse)
  public readonly offerExclusive!: OfferUserResponse | null;

  @ApiProperty({ type: () => LiveStreamPublicResponse, required: true, nullable: true })
  @Expose()
  @Type(() => LiveStreamPublicResponse)
  public readonly liveStream!: LiveStreamPublicResponse | null;

  @ApiProperty({ required: true, nullable: false })
  @IsObject()
  @Type(() => Object)
  @Expose()
  public readonly meta!: PrismaJson.NotificationPayload;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      status: true,
      type: true,
      message: true,
      provider: true,
      meta: true,
      challenge: { select: UserChallengeProgressResponse.prismaSelect() },
      storeChallenge: { select: ChallengeResponse.prismaSelect() },
      user: { select: UserMinimalResponse.prismaSelect() },
      creator: { select: UserMinimalResponse.prismaSelect() },
      leaderboard: { select: LeaderboardPublicResponse.prismaSelect() },
      raffle: { select: RaffleUserShortResponse.prismaSelect() },
      event: { select: EventPublicResponse.prismaSelect() },
      store: { select: StoreUsersResponse.prismaSelect() },
      storeProduct: { select: StoreProductPublicResponse.prismaSelect() },
      lootbox: { select: LootboxUserResponse.prismaSelect(crypto.randomUUID()) },
      transaction: { select: TransactionUserResponse.prismaSelect() },
      subscription: { select: SubscriptionUserResponse.prismaSelect() },
      order: { select: OrderMinimalResponse.prismaSelect() },
      offerExclusive: { select: OfferUserResponse.prismaSelect() },
      liveStream: { select: LiveStreamPublicResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['notification'], 'findUnique'>['select'];
  }
}
