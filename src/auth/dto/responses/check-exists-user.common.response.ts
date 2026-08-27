import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';

export class CheckExistsUserCommonResponse {
  @ApiProperty({ type: 'boolean' })
  @IsOptional()
  @IsBoolean()
  @Expose()
  public readonly emailAvailable?: boolean;

  @ApiProperty({ type: 'boolean' })
  @IsOptional()
  @IsBoolean()
  @Expose()
  public readonly usernameAvailable?: boolean;
}
