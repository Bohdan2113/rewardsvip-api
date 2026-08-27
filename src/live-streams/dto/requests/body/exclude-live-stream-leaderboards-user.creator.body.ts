import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsUUID } from 'class-validator';

export class ExcludeLiveStreamLeaderboardUserCreatorBody {
  @ApiProperty({
    type: 'string',
    format: 'uuid',
    required: true,
    nullable: false,
  })
  @IsUUID('all')
  @Type(() => String)
  public readonly userId!: string;

  @ApiProperty({
    type: 'string',
    format: 'uuid',
    required: false,
    nullable: false,
    description: 'Do not send for exclude cross all leaderboards (globally)',
  })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly leaderboardId?: string | null;
}
