import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsUUID } from 'class-validator';
import { CreateLiveStreamLeaderboardCreatorBody } from './create-live-stream-leaderboard.creator.body';

export class CreateLiveStreamLeaderboardAdminBody extends CreateLiveStreamLeaderboardCreatorBody {
  @ApiProperty({ type: 'string', format: 'uuid', required: false, nullable: false })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly creatorId?: string | null;
}
