import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';

@Exclude()
export class ExperienceLevelPublicResponse {
  @ApiProperty({ type: 'integer', format: 'uri' })
  @Expose()
  @Type(() => Number)
  public readonly level!: number;

  @ApiProperty({ type: 'string', format: 'decimal' })
  @Expose()
  @Type(() => String)
  public readonly points!: Decimal;

  public static prismaSelect() {
    return {
      level: true,
      points: true,
    } satisfies Prisma.Args<PrismaService['$']['experienceLevel'], 'findUnique'>['select'];
  }
}
