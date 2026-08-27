import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsDate, IsString, IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { CasinoProviderCommonResponse } from './casino-provider.common.response';

export class CasinoConnectionCreatorResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty()
  @IsBoolean()
  @Expose()
  public readonly isFaux!: boolean;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly refferalCode!: string;

  @ApiProperty({ type: () => CasinoProviderCommonResponse })
  @Expose()
  @Type(() => CasinoProviderCommonResponse)
  public readonly provider!: CasinoProviderCommonResponse;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      isFaux: true,
      refferalCode: true,
      provider: { select: CasinoProviderCommonResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['casinoConnection'], 'findUnique'>['select'];
  }
}
