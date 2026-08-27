import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsDate } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { CasinoProviderTypeEnum, Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { CasinoProviderSystemResponse } from './casino-provider.system.response';

export class CasinoProviderCommonResponse extends CasinoProviderSystemResponse {
  @ApiProperty({ type: 'string', required: false, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly shortCode!: string | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly platformUrl!: string | null;

  @ApiProperty({ type: 'string', enum: CasinoProviderTypeEnum, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly type!: string;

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

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, minimum: 0.01, maximum: 5 })
  @Expose()
  @Type(() => String)
  public readonly experienceCoefficient!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, minimum: 0.01, maximum: 5 })
  @Expose()
  @Type(() => String)
  public readonly wagerCoefficient!: Decimal;

  static prismaSelect() {
    return {
      ...CasinoProviderSystemResponse.prismaSelect(),

      type: true,
      createdAt: true,
      updatedAt: true,
      shortCode: true,
      platformUrl: true,
      experienceCoefficient: true,
      wagerCoefficient: true,
    } satisfies Prisma.Args<PrismaService['$']['casinoProvider'], 'findUnique'>['select'];
  }
}
