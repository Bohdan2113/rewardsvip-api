import { ChallengeStatus, Prisma, StoreChallengeType } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ChallengeAchievementResponse } from './challenge.achievement.response';
import { ChallengeSettingsResponse } from './settings/challenge-settings.response';
import { TemplateUserResponse } from './template.user.response';
import { UserChallengeProgressResponse } from './user-challenge-progress.response';

export class ChallengeUserResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'Some title' })
  @Expose()
  public readonly title!: string | null;

  @ApiProperty({ example: 'Some description' })
  @Expose()
  public readonly description!: string | null;

  @ApiProperty()
  @Type(() => ChallengeSettingsResponse)
  @Expose()
  public readonly settings!: ChallengeSettingsResponse | null;

  @ApiProperty()
  @Type(() => UserChallengeProgressResponse)
  @Expose()
  public readonly userChallenges!: UserChallengeProgressResponse[];

  @ApiProperty()
  @Type(() => ChallengeAchievementResponse)
  @Expose()
  public readonly achievements!: ChallengeAchievementResponse | null;

  @ApiProperty({ example: 3600 })
  @Expose()
  public readonly targetDuration!: number;

  @ApiProperty({ example: '36.00' })
  @Expose()
  public readonly targetAmount!: string;

  @ApiProperty({ example: 20 })
  @Expose()
  public readonly targetLevel!: number | null;

  @ApiProperty({
    type: 'string',
    format: 'uri',
    required: true,
    nullable: true,
    example: 'https://discord.gg/DMdy74hk',
  })
  @Expose()
  public readonly targetActionUrl!: string | null;

  @ApiProperty({ example: 'someIdString' })
  @Expose()
  public readonly target!: string | null;

  @ApiProperty({ example: '36.00' })
  @Expose()
  public readonly rewardAmount!: string;

  @ApiProperty({ example: '20.00' })
  @Expose()
  public readonly cashBonus!: string | null;

  @ApiProperty({ example: 'color' })
  @Expose()
  public readonly primaryColor!: string | null;

  @ApiProperty({ example: 'color' })
  @Expose()
  public readonly gradientColor!: string | null;

  @ApiProperty({ example: 'img' })
  @Expose()
  public readonly imgUrl!: string | null;

  @ApiProperty({ enum: StoreChallengeType, example: StoreChallengeType.BOUNTY })
  @Expose()
  public readonly type!: StoreChallengeType;

  @ApiProperty()
  @Type(() => TemplateUserResponse)
  @Expose()
  public readonly challengeTemplate!: TemplateUserResponse;

  static prismaSelect(userId: string) {
    return {
      id: true,
      targetDuration: true,
      targetAmount: true,
      targetLevel: true,
      title: true,
      description: true,
      target: true,
      targetActionUrl: true,
      rewardAmount: true,
      type: true,
      primaryColor: true,
      gradientColor: true,
      imgUrl: true,
      cashBonus: true,
      settings: { select: ChallengeSettingsResponse.prismaSelect() },
      challengeTemplate: { select: TemplateUserResponse.prismaSelect() },
      achievements: { select: ChallengeAchievementResponse.prismaSelect() },
      userChallenges: {
        where: { userId: userId, status: { not: ChallengeStatus.ARCHIVED } },
        select: UserChallengeProgressResponse.prismaSelect(),
      },
    } satisfies Prisma.StoreChallengeSelect;
  }
}
