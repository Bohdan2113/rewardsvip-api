import { Prisma, StoreChallengeStatus } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ChainSettingsResponse } from '../settings/chain-settings.response';
import { ChallengeChainResponse } from './challenge.chain.response';

export class ChainResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: StoreChallengeStatus.DRAFT, enum: StoreChallengeStatus })
  @Expose()
  public readonly status!: StoreChallengeStatus;

  @ApiProperty({ example: 1 })
  @Expose()
  public readonly storeId!: string;

  @ApiProperty()
  @Type(() => ChainSettingsResponse)
  @Expose()
  public readonly settings!: ChainSettingsResponse | null;

  @ApiProperty({ type: () => ChallengeChainResponse, isArray: true })
  @Type(() => ChallengeChainResponse)
  @Expose()
  public readonly challenges!: ChallengeChainResponse[];

  static prismaSelect() {
    return {
      id: true,
      status: true,
      storeId: true,
      settings: true,
      challenges: { orderBy: { order: 'asc' }, select: ChallengeChainResponse.prismaSelect() },
    } satisfies Prisma.ChallengeChainSelect;
  }
}
