import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class ExcludeLeaderboardUserCreatorBody {
  @ApiProperty({
    type: 'string',
    required: true,
    nullable: false,
  })
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly casinoUsername!: string;

  @ApiProperty({
    type: 'string',
    format: 'uuid',
    required: true,
    nullable: false,
  })
  @IsUUID('all')
  @Type(() => String)
  public readonly providerId!: string;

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
