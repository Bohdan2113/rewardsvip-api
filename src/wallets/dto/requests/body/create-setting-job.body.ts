import { CronTask } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum } from 'class-validator';

export class CreateSettingJobBody {
  @ApiProperty({
    description: 'Cron Task',
    enum: CronTask,
    example: 'EVERY_WEEK',
  })
  @IsEnum(CronTask)
  @Type(() => String)
  public readonly task!: CronTask;
}
