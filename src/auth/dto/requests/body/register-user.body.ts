import { ApiProperty, OmitType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsEnum, IsNotEmpty, IsString, Length, Matches } from 'class-validator';
import { UserReference } from '../../../../../libs/common/src/prisma/.generated/client';
import { LoginUserBody } from './login-user.body';

export class RegisterUserBody extends OmitType(LoginUserBody, ['username'] as const) {
  @ApiProperty({ type: 'string', required: true, nullable: false, example: 'system@rewards.gg' })
  @IsNotEmpty()
  @IsEmail()
  @IsString()
  @Type(() => String)
  public readonly email!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false, example: 'username' })
  @Matches(/^[\p{L}\p{N}_]+$/u, { message: 'You can use letters, numbers and underscores' })
  @Length(2, 20)
  @IsString()
  @Type(() => String)
  public readonly username!: string;

  @ApiProperty({
    enum: UserReference,
    required: true,
    nullable: false,
    title: 'Reference of login',
    default: UserReference.SITE_DIRECT,
  })
  @IsEnum(UserReference)
  @Type(() => String)
  public readonly reference: UserReference = UserReference.SITE_DIRECT;
}
