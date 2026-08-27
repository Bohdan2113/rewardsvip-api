import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ChallengeChainChallengeResponse } from '../chain/challenge.chain.response';
import { ChainSettingsResponse } from '../settings/chain-settings.response';
import { MetaSystemResponse } from './meta.system.response';

export class ChainSystemResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty()
  @Type(() => ChainSettingsResponse)
  @Expose()
  public readonly settings!: ChainSettingsResponse | null;

  @ApiProperty()
  @Type(() => MetaSystemResponse)
  @Expose()
  public readonly meta!: MetaSystemResponse[];

  @ApiProperty()
  @Type(() => ChallengeChainChallengeResponse)
  @Expose()
  public readonly challenges!: ChallengeChainChallengeResponse[];

  static prismaSelect(userId: string) {
    return {
      id: true,
      settings: true,
      meta: { where: { userId }, select: MetaSystemResponse.prismaSelect() },
      challenges: { orderBy: { order: 'asc' }, select: ChallengeChainChallengeResponse.prismaSelect(userId) },
    } satisfies Prisma.ChallengeChainSelect;
  }
}
