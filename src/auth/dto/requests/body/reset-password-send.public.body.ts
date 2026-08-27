import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail } from 'class-validator';

export class ResetPasswordSendPublicBody {
  @ApiProperty({ type: 'string', required: true, nullable: false, example: 'user@rewards.vip' })
  @IsEmail()
  @Type(() => String)
  public readonly email!: string;
}
