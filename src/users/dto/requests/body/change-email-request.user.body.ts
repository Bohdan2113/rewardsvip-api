import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail } from 'class-validator';

export class ChangeEmailRequestUserBody {
  @ApiProperty({
    type: 'string',
    required: true,
    nullable: false,
    example: 'user@rewards.vip',
    description: 'The new email address the user wants to switch to.',
  })
  @IsEmail()
  @Type(() => String)
  public readonly email!: string;
}
