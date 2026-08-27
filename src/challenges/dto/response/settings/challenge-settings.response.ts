import { RestartType } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { Prisma } from '@app/common/prisma/.generated/client';

export class ChallengeSettingsResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: RestartType.EVERY_WEEK, enum: RestartType })
  @Expose()
  public readonly restartType!: RestartType;

  @ApiProperty({ example: 5 })
  @Expose()
  public readonly maxClaimCount!: number | null;

  static prismaSelect() {
    return {
      id: true,
      maxClaimCount: true,
      restartType: true,
    } satisfies Prisma.ChallengeSettingsSelect;
  }
}
