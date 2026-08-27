import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, ValidateNested } from 'class-validator';
import { UserAchievementCreatorResponse } from 'src/achievements/dto/response/user-achievement.creator.response';
import { CasinoReferralPublicResponse } from 'src/casinos/dto/responses/casino-referral.public.response';
import { SubscriptionUserResponse } from 'src/subscriptions/dto/responses/subscription.user.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { WalletUserResponse } from '../../../wallets/dto/response/wallet.user.response';
import { OAuthCommonResponse } from '../../../auth/dto/responses/oauth.common.response';
import { UserCryptoAddressCreatorResponse } from './user-crypto-address.creator.response';
import { UserNoteCreatorResponse } from './user-note.creator.response';
import { UserPublicResponse } from './user.public.response';

export class UserCreatorResponse extends UserPublicResponse {
  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsNotEmpty()
  @IsString()
  @Expose()
  public readonly walletUsdtERC20!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsNotEmpty()
  @IsString()
  @Expose()
  public readonly walletUsdtTRC20!: string | null;

  @ApiProperty({ type: 'integer', required: true, nullable: false, minimum: 1 })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly experienceLevel!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, minimum: 0 })
  @Expose()
  @Type(() => String)
  public readonly experiencePoints!: Decimal;

  @ApiProperty({ type: () => UserCryptoAddressCreatorResponse, isArray: true, required: true, nullable: true })
  @Expose()
  @Type(() => UserCryptoAddressCreatorResponse)
  public readonly cryptoAddresses!: UserCryptoAddressCreatorResponse[];

  @ApiProperty({ type: () => WalletUserResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => WalletUserResponse)
  public readonly wallets!: WalletUserResponse[];

  @ApiProperty({ type: () => CasinoReferralPublicResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => CasinoReferralPublicResponse)
  public readonly casinoReferrals!: CasinoReferralPublicResponse[];

  @ApiProperty({ type: () => OAuthCommonResponse, isArray: true })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => OAuthCommonResponse)
  public readonly oauthTokens!: OAuthCommonResponse[];

  @ApiProperty({ type: () => SubscriptionUserResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => SubscriptionUserResponse)
  public readonly subscriptions!: SubscriptionUserResponse[];

  @ApiProperty({ type: () => UserAchievementCreatorResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => UserAchievementCreatorResponse)
  public readonly userAchievements!: UserAchievementCreatorResponse[];

  @ApiProperty({ type: () => UserNoteCreatorResponse, isArray: true, required: true, nullable: true })
  @Expose()
  @Type(() => UserNoteCreatorResponse)
  public readonly notes!: UserNoteCreatorResponse[];

  static prismaSelect(creatorId: string) {
    return {
      ...UserPublicResponse.prismaSelect(),

      walletUsdtERC20: true,
      walletUsdtTRC20: true,
      experienceLevel: true,
      experiencePoints: true,
      cryptoAddresses: {
        select: UserCryptoAddressCreatorResponse.prismaSelect(),
        orderBy: { createdAt: 'desc' },
      },
      wallets: {
        select: WalletUserResponse.prismaSelect(),
        where: { store: { ownerId: creatorId } },
      },
      subscriptions: {
        select: SubscriptionUserResponse.prismaSelect(),
        where: { subscribedToId: creatorId },
      },
      casinoReferrals: {
        select: CasinoReferralPublicResponse.prismaSelect(),
        where: { subscriptionReferral: { subscription: { subscribedToId: creatorId } } },
      },
      oauthTokens: { select: OAuthCommonResponse.prismaSelect() },
      userAchievements: {
        select: UserAchievementCreatorResponse.prismaSelect(),
        where: { achievement: { OR: [{ creatorId }, { creatorId: null }] } },
      },
      notes: {
        select: UserNoteCreatorResponse.prismaSelect(),
        orderBy: { createdAt: Prisma.SortOrder.desc },
        where: { subscription: { subscribedToId: creatorId } },
      },
    } satisfies Prisma.Args<PrismaService['$']['user'], 'findUnique'>['select'];
  }
}
