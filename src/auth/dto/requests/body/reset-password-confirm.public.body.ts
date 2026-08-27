import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsJWT, IsString, IsStrongPassword, Length } from 'class-validator';

export class ResetPasswordConfirmPublicBody {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsJWT()
  @Type(() => String)
  public readonly jwt!: string;

  @ApiProperty({ type: 'string', format: 'password', required: true, nullable: false })
  @IsStrongPassword({ minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 })
  @Length(5, 20)
  @IsString()
  @Type(() => String)
  public readonly updatedPassword!: string;
}
