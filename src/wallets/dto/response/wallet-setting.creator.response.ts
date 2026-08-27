import { CronTask } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class WalletSettingCreatorResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT', enum: CronTask })
  @Expose()
  public readonly task!: CronTask;

  public static prismaSelect() {
    return {
      id: true,
      task: true,
    } satisfies Prisma.Args<PrismaService['$']['walletCreatorSettings'], 'findUnique'>['select'];
  }
}
