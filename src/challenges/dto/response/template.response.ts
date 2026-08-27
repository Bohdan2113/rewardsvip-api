import { ChallengeType, CheckType, Prisma, WalletType } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { ProviderResponse, SystemProviderResponse } from './provider.response';

export class TemplateResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'AMOUNT_BASED' })
  @Expose()
  public readonly type!: ChallengeType;

  @ApiProperty({ example: 'STREAMER' })
  @Expose()
  public readonly serviceType!: WalletType;

  @ApiProperty({ example: 'Some Title' })
  @Expose()
  public readonly title!: string;

  @ApiProperty({ example: 'Some Description' })
  @Expose()
  public readonly description!: string | null;

  @ApiProperty({ example: '20', type: 'string' })
  @Expose()
  public readonly generalTokenReward!: string;

  @ApiProperty({ example: 'MANUAL' })
  @Expose()
  public readonly checkType!: CheckType;

  @ApiProperty({ example: 'ProviderResponse' })
  @Type(() => ProviderResponse)
  @Expose()
  public readonly provider!: ProviderResponse;

  static prismaSelect() {
    return {
      id: true,
      title: true,
      description: true,
      type: true,
      serviceType: true,
      checkType: true,
      generalTokenReward: true,
      provider: { select: ProviderResponse.prismaSelect() },
    } satisfies Prisma.ChallengeTemplateSelect;
  }
}

export class SystemTemplateResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'AMOUNT_BASED' })
  @Expose()
  public readonly type!: ChallengeType;

  @ApiProperty({ example: 'ProviderResponse' })
  @Type(() => SystemProviderResponse)
  @Expose()
  public readonly provider!: SystemProviderResponse;

  static prismaSelect() {
    return {
      id: true,
      type: true,
      provider: { select: SystemProviderResponse.prismaSelect() },
    } satisfies Prisma.ChallengeTemplateSelect;
  }
}
