import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { AchievementUserResponse } from './achievement.user.response';

export class UserAchievementCreatorResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false, example: 1 })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    required: true,
    nullable: false,
    example: '2025-07-07T10:11:05.001Z',
  })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    required: true,
    nullable: false,
    example: '2025-07-07T10:11:05.001Z',
  })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'integer', required: true, nullable: false, example: 1 })
  @Expose()
  @Type(() => Number)
  public readonly count!: number;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false, example: 1 })
  @Expose()
  @Type(() => String)
  public readonly achievementId!: string;

  @ApiProperty({
    type: () => AchievementUserResponse,
    required: true,
    nullable: false,
  })
  @Expose()
  @Type(() => AchievementUserResponse)
  public readonly achievement!: AchievementUserResponse;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      count: true,
      achievementId: true,
      achievement: { select: AchievementUserResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['userAchievement'], 'findUnique'>['select'];
  }
}
