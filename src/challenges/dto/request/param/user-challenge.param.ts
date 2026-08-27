import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class UserChallengeParams {
  @ApiProperty({ example: 1, description: 'Resource identifier' })
  @Type(() => String)
  @IsUUID('all')
  public creatorId!: string;

  @ApiProperty({ example: 1, description: 'Resource identifier' })
  @Type(() => String)
  @IsUUID('all')
  public userId!: string;
}
