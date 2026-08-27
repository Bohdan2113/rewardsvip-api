import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsDate, IsOptional, ValidateNested } from 'class-validator';
import { CasinoReferralPublicResponse } from 'src/casinos/dto/responses/casino-referral.public.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { UserAchievementUserResponse } from '../../../achievements/dto/response/user-achievement.user.response';
import { SubscriptionCreatorResponse } from '../../../subscriptions/dto/responses/subscription.creator.response';
import { UserNoteAdminResponse } from './user-note.admin.response';
import { UserStatisticUserResponse } from './user-statistic.user.response';
import { UserUserResponse } from './user.user.response';

export class UserAdminResponse extends UserUserResponse {
  @ApiProperty({ type: () => CasinoReferralPublicResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => CasinoReferralPublicResponse)
  public readonly casinoReferrals!: CasinoReferralPublicResponse[];

  @ApiProperty({ type: () => SubscriptionCreatorResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => SubscriptionCreatorResponse)
  public readonly subscriptions!: SubscriptionCreatorResponse[];

  @ApiProperty({ type: () => UserAchievementUserResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => UserAchievementUserResponse)
  public readonly userAchievements!: UserAchievementUserResponse[];

  @ApiProperty({ type: () => UserStatisticUserResponse, required: true, nullable: true })
  @ValidateNested()
  @Expose()
  @Type(() => UserStatisticUserResponse)
  public readonly userStatistic!: UserStatisticUserResponse | null;

  @ApiProperty({ type: () => UserNoteAdminResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => UserNoteAdminResponse)
  public readonly notes!: UserNoteAdminResponse[];

  @ApiProperty()
  @IsBoolean()
  @Expose()
  public readonly isDeleted!: boolean;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: true })
  @IsOptional()
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly adminGrantedAt!: Date | null;

  @ApiProperty()
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly multiAccountsDetected!: boolean;

  static prismaSelect() {
    return {
      ...UserUserResponse.prismaSelect(),

      isDeleted: true,
      adminGrantedAt: true,
      multiAccountsDetected: true,
      casinoReferrals: { select: CasinoReferralPublicResponse.prismaSelect() },
      subscriptions: { select: SubscriptionCreatorResponse.prismaSelect() },
      userAchievements: { select: UserAchievementUserResponse.prismaSelect() },
      userStatistic: { select: UserStatisticUserResponse.prismaSelect() },
      notes: {
        select: UserNoteAdminResponse.prismaSelect(),
        orderBy: { createdAt: Prisma.SortOrder.desc },
        where: { subscriptionId: null },
      },
    } satisfies Prisma.Args<PrismaService['$']['user'], 'findUnique'>['select'];
  }
}
