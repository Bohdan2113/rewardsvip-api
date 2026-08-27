import { Prisma } from '@app/common/prisma/.generated/client';
import { ChallengeType, CheckType, ProviderEnum } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { CasinoProviderCommonResponse } from 'src/casinos/dto/responses/casino-provider.common.response';
import { CasinoProviderSystemResponse } from '../../../casinos/dto/responses/casino-provider.system.response';

export class ProviderResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'Twitch' })
  @Expose()
  public readonly name!: string;

  @ApiProperty({ type: () => CasinoProviderCommonResponse, nullable: true })
  @Expose()
  @Type(() => CasinoProviderCommonResponse)
  public readonly casinoProvider!: CasinoProviderCommonResponse | null;

  @ApiProperty({ example: '[MANUAL, AUTO]', enum: ProviderEnum, isArray: true })
  @Expose()
  public readonly supportedTypesOfChecks!: CheckType[];

  @ApiProperty({ example: '[SUBSCRIBE, TIME_BASED]', enum: ChallengeType, isArray: true })
  @Expose()
  public readonly actionSupportedTypes!: ChallengeType[] | string[];

  static prismaSelect() {
    return {
      id: true,
      name: true,
      supportedTypesOfChecks: true,
      actionSupportedTypes: true,
      casinoProvider: { select: CasinoProviderCommonResponse.prismaSelect() },
    } satisfies Prisma.ChallengeProviderSelect;
  }
}

export class SystemProviderResponse {
  @ApiProperty({ example: 'Twitch' })
  @Expose()
  public readonly name!: string;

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
