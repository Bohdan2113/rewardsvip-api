import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString } from 'class-validator';

export class UsernameParams {
  @ApiProperty({ example: 'Some', description: 'Creator Username' })
  @Type(() => String)
  @IsString()
  public username!: string;
}
