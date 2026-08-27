import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsString, IsStrongPassword, Length } from 'class-validator';

export class ChangePasswordUserBody {
  @ApiProperty({ type: 'string', format: 'password', required: false, nullable: false })
  @IsStrongPassword({ minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 })
  @Length(5, 20)
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly previousPassword?: string;

  @ApiProperty({ type: 'string', format: 'password', required: true, nullable: false })
  @IsStrongPassword({ minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1 })
  @Length(5, 20)
  @IsString()
  @Type(() => String)
  public readonly updatedPassword!: string;
}
