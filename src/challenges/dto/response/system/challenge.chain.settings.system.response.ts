import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ChainSettingsResponse } from '../settings/chain-settings.response';
import { ChallengeSettingSystemResponse } from './challenge.settings.system.response';

export class ChallengeChainSettingSystemResponse extends OmitType(ChallengeSettingSystemResponse, [
  'settings',
] as const) {
  @ApiProperty({ example: false, type: 'boolean' })
  @Type(() => ChainSettingsResponse)
  @Expose()
  public readonly settings!: ChainSettingsResponse | null;

  static prismaSelect() {
    return {
      id: true,
      status: true,
      settings: { select: ChainSettingsResponse.prismaSelect() },
    } satisfies Prisma.ChallengeChainSelect;
  }
}
