import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsString } from 'class-validator';

export class SetupTwoFactorUserResponse {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly secret!: string;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly otpauthUrl!: string;

  @ApiProperty({ type: 'string', isArray: true, required: true, nullable: false })
  @IsString({ each: true })
  @Expose()
  @Type(() => String)
  public readonly backupCodes!: string[];
}
