import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ChallengeResponse } from '../challenge.response';
import { ChallengeUserResponse } from '../challenge.user.response';
import { ChallengeSystemWithoutChainResponse } from '../system/challenge.system.response';

export class ChallengeChainResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly order!: number;

  @ApiProperty()
  @Type(() => ChallengeResponse)
  @Expose()
  public readonly challenge!: ChallengeResponse;

  static prismaSelect() {
    return {
      order: true,
      challenge: { select: ChallengeResponse.prismaSelect() },
    } satisfies Prisma.ChallengeChainChallengeSelect;
  }
}

export class ChallengeChainChallengeResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly order!: number;

  @ApiProperty()
  @Type(() => ChallengeSystemWithoutChainResponse)
  @Expose()
  public readonly challenge!: ChallengeSystemWithoutChainResponse;

  static prismaSelect(userId: string) {
    return {
      order: true,
      challenge: { select: ChallengeSystemWithoutChainResponse.prismaSelect(userId) },
    } satisfies Prisma.ChallengeChainChallengeSelect;
  }
}

export class ChallengeChainUserResponse extends OmitType(ChallengeChainResponse, ['challenge'] as const) {
  @ApiProperty()
  @Type(() => ChallengeUserResponse)
  @Expose()
  public readonly challenge!: ChallengeUserResponse;

  static prismaSelect(userId: string) {
    return {
      ...ChallengeChainResponse.prismaSelect(),
      challenge: { select: ChallengeUserResponse.prismaSelect(userId) },
    } satisfies Prisma.ChallengeChainChallengeSelect;
  }
}
