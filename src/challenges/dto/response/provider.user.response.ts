import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { CasinoProviderSystemResponse } from '../../../casinos/dto/responses/casino-provider.system.response';
import { ProviderResponse } from './provider.response';

export class ProviderUserResponse extends OmitType(ProviderResponse, [
  'supportedTypesOfChecks',
  'id',
  'actionSupportedTypes',
  'casinoProvider',
] as const) {
  @ApiProperty({ type: () => CasinoProviderSystemResponse, nullable: true })
  @Expose()
  @Type(() => CasinoProviderSystemResponse)
  public readonly casinoProvider!: CasinoProviderSystemResponse | null;

  static prismaSelect() {
    return {
      name: true,
      casinoProvider: { select: CasinoProviderSystemResponse.prismaSelect() },
    } satisfies Prisma.ChallengeProviderSelect;
  }
}
