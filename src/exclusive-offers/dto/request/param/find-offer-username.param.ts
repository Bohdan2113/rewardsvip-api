import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString } from 'class-validator';

export class FindOfferUsernameParams {
  @ApiProperty({ example: 1, description: 'Creator username' })
  @Type(() => String)
  @IsString()
  public username!: string;
}
