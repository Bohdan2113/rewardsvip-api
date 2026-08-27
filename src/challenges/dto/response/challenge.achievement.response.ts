import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class ChallengeAchievementResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false, example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false, example: 'Stake' })
  @Expose()
  public readonly name!: string;

  @ApiProperty({ type: 'string', required: true, nullable: true, example: null })
  @Expose()
  public readonly ico!: string | null;

  static prismaSelect() {
    return {
      id: true,
      name: true,
      ico: true,
    } satisfies Prisma.Args<PrismaService['$']['achievement'], 'findUnique'>['select'];
  }
}
