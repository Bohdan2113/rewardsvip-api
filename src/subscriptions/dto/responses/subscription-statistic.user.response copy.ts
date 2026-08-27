import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsString } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';

export class SubscriptionStatisticUserResponse {
  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly walletsBalancesTotal!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly earnsTotal!: Decimal;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly earnsMonthlyTotal!: Decimal;

  static prismaSelect() {
    return {
      walletsBalancesTotal: true,
      earnsTotal: true,
      earnsMonthlyTotal: true,
    } satisfies Prisma.Args<PrismaService['$']['subscriptionStatistic'], 'findUnique'>['select'];
  }
}
