import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class LiveStreamLeaderboardCommonParams {
  @ApiProperty({ type: 'string', format: 'uuid', required: false, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly leaderboardId!: string;
}
