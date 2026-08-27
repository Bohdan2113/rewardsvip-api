import { Prisma, StoreChallengeStatus } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ChainSettingsResponse } from '../settings/chain-settings.response';
import { ChallengeChainUserResponse } from './challenge.chain.response';

export class ChainUserResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: StoreChallengeStatus.DRAFT, enum: StoreChallengeStatus })
  @Expose()
  public readonly status!: StoreChallengeStatus;

  @ApiProperty()
  @Type(() => ChainSettingsResponse)
  @Expose()
  public readonly settings!: ChainSettingsResponse | null;

  @ApiProperty()
  @Type(() => ChallengeChainUserResponse)
  @Expose()
  public readonly challenges!: ChallengeChainUserResponse[];

  static prismaSelect(userId: string) {
    return {
      id: true,
      status: true,
      settings: { select: ChainSettingsResponse.prismaSelect() },
      challenges: { orderBy: { order: 'asc' }, select: ChallengeChainUserResponse.prismaSelect(userId) },
    } satisfies Prisma.ChallengeChainSelect;
  }
}
