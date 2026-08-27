import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsOptional, IsString } from 'class-validator';

export class CheckExistsUserPublicBody {
  @ApiProperty({ type: 'string', required: false, nullable: false, example: 'user@rewards.vip' })
  @IsOptional()
  @IsEmail()
  @Type(() => String)
  public readonly email?: string;

  @ApiProperty({ type: 'string', required: false, nullable: false, example: 'username' })
  @IsOptional()
  @IsString()
  @Type(() => String)
  public readonly username?: string;
}
