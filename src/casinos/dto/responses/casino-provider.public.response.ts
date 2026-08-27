import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { CasinoProviderCommonResponse } from './casino-provider.common.response';
import { IsBoolean } from 'class-validator';

@Exclude()
export class CasinoProviderPublicResponse extends CasinoProviderCommonResponse {
  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @Expose()
  @IsBoolean()
  public readonly isDisabled!: boolean;

  public static prismaSelect() {
    return {
      ...CasinoProviderCommonResponse.prismaSelect(),

      isDisabled: true,
    } satisfies Prisma.Args<PrismaService['$']['casinoProvider'], 'findUnique'>['select'];
  }
}
