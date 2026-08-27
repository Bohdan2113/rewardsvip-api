import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class LeaderboardPrizePublicResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly order!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly cash!: Decimal | null;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly points!: Decimal;

  static prismaSelect() {
    return {
      order: true,
      cash: true,
      points: true,
    } satisfies Prisma.Args<PrismaService['$']['leaderboardPrize'], 'findUnique'>['select'];
  }
}
