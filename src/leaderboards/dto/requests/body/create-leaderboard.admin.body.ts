import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { CreateLeaderboardCreatorBody } from './create-leaderboard.creator.body';

export class CreateLeaderboardAdminBody extends CreateLeaderboardCreatorBody {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly creatorId!: string;
}
