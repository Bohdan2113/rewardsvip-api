import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsInt } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

@Exclude()
export class LiveStreamUserLevelPublicResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @IsInt()
  @Type(() => Number)
  public readonly watchLevel!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly watchPoints!: Prisma.Decimal;

  static prismaSelect() {
    return {
      watchPoints: true,
      watchLevel: true,
    } satisfies Prisma.Args<PrismaService['$']['liveStreamUserLevel'], 'findFirst'>['select'];
  }
}
