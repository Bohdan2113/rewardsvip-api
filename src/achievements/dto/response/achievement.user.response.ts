import { PrismaService } from '@app/common';
import { AchievementDefault, Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean } from 'class-validator';
import { UserShortResponse } from '../../../auth/dto/responses/user-short.common.response';

export class AchievementUserResponse {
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

  @ApiProperty()
  @IsBoolean()
  @Expose()
  public readonly isDeleted!: boolean;

  @ApiProperty({ type: 'string', required: true, nullable: false, example: 'Stake' })
  @Expose()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false, example: 'Stake' })
  @Expose()
  @Type(() => String)
  public readonly description!: string;

  @ApiProperty({ type: 'string', required: true, nullable: true, example: null })
  @Expose()
  @Type(() => String)
  public readonly ico!: string | null;

  @ApiProperty({ enum: AchievementDefault, required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly default!: AchievementDefault | null;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: true, example: 1 })
  @Expose()
  @Type(() => String)
  public readonly creatorId!: string | null;

  @ApiProperty({ type: () => UserShortResponse, required: true, nullable: true, example: 1 })
  @Expose()
  @Type(() => UserShortResponse)
  public readonly creator!: UserShortResponse | null;

  static prismaSelect() {
    return {
      id: true,
      name: true,
      description: true,
      ico: true,
      default: true,
      createdAt: true,
      updatedAt: true,
      isDeleted: true,
      creatorId: true,
      creator: { select: UserShortResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['achievement'], 'findUnique'>['select'];
  }
}
