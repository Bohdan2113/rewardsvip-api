import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { ExcludeLeaderboardUserCreatorBody } from './exclude-leaderboards-user.creator.body';

export class ExcludeLeaderboardUserAdminBody extends ExcludeLeaderboardUserCreatorBody {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly creatorId!: string;
}
