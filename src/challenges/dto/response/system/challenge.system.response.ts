import { ChallengeStatus, Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ChainSettingsResponse } from '../settings/chain-settings.response';
import { ChallengeSettingsResponse } from '../settings/challenge-settings.response';
import { SystemTemplateResponse } from '../template.response';
import { UserChallengeProgressResponse } from '../user-challenge-progress.response';
import { ChallengeChainSystemResponse } from './challenge.chain.system.response';
import { MetaSystemResponse } from './meta.system.response';

export class SystemChallengeResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: false, type: 'boolean' })
  @Expose()
  public readonly isChain!: boolean;

  @ApiProperty({ example: '36.00' })
  @Expose()
  public readonly targetAmount!: string;

  @ApiProperty({ example: 10 })
  @Expose()
  public readonly targetLevel!: number | null;

  @ApiProperty()
  @Type(() => UserChallengeProgressResponse)
  @Expose()
  public readonly userChallenges!: UserChallengeProgressResponse[];

  @ApiProperty()
  @Type(() => ChallengeChainSystemResponse)
  @Expose()
  public readonly challengeChainChallenge!: ChallengeChainSystemResponse[];

  @ApiProperty()
  @Type(() => SystemTemplateResponse)
  @Expose()
  public readonly challengeTemplate!: SystemTemplateResponse;

  @ApiProperty()
  @Type(() => ChainSettingsResponse)
  @Expose()
  public readonly settings!: ChallengeSettingsResponse | null;

  @ApiProperty()
  @Type(() => MetaSystemResponse)
  @Expose()
  public readonly meta!: MetaSystemResponse | null;

  static prismaSelect(userId: string) {
    return {
      id: true,
      isChain: true,
      targetAmount: true,
      targetLevel: true,
      challengeTemplate: { select: SystemTemplateResponse.prismaSelect() },
      userChallenges: {
        where: { userId, status: { not: ChallengeStatus.ARCHIVED } },
        select: UserChallengeProgressResponse.prismaSelect(),
      },
      challengeChainChallenge: { select: ChallengeChainSystemResponse.prismaSelect(userId), take: 1 },
      settings: { select: ChallengeSettingsResponse.prismaSelect() },
      meta: { select: MetaSystemResponse.prismaSelect() },
    } satisfies Prisma.StoreChallengeSelect;
  }
}

export class ChallengeSystemWithoutChainResponse {
  @Expose()
  public readonly userChallenges!: UserChallengeProgressResponse[];

  static prismaSelect(userId: string) {
    return {
      id: true,
      userChallenges: {
        where: { userId, status: { not: ChallengeStatus.ARCHIVED } },
        select: UserChallengeProgressResponse.prismaSelect(),
        take: 1,
      },
    } satisfies Prisma.StoreChallengeSelect;
  }
}
