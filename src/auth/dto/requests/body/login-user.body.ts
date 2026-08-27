import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsString, IsStrongPassword, Length } from 'class-validator';
import { UserRole } from '../../../../../libs/common/src/prisma/.generated/client';

export class LoginUserBody {
  @ApiProperty({ type: 'string', required: true, nullable: false, example: 'system@rewards.gg' })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly username!: string;

  @ApiProperty({ type: 'string', format: 'password', required: true, nullable: false, example: '#Password4Root' })
  @IsStrongPassword({ minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 })
  @Length(5, 20)
  @IsString()
  @Type(() => String)
  public readonly password!: string;

  @ApiProperty({
    enum: UserRole,
    required: true,
    nullable: false,
    title: 'Source of login',
    default: UserRole.USER,
  })
  @IsEnum(UserRole)
  @Type(() => String)
  public readonly source!: UserRole;
}
