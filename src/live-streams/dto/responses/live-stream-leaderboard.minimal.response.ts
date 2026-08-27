import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src';
import { LiveStreamLeaderboardStatus, Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class LiveStreamLeaderboardMinimalResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly startedAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly endedAt!: Date;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly maskUsernames!: boolean;

  @ApiProperty({ enum: LiveStreamLeaderboardStatus, isArray: false, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly status!: LiveStreamLeaderboardStatus;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      startedAt: true,
      endedAt: true,
      name: true,
      maskUsernames: true,
      status: true,
    } satisfies Prisma.Args<PrismaService['$']['liveStreamLeaderboard'], 'findUnique'>['select'];
  }
}
