import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class TwoFactorBackupCodeBody {
  @ApiProperty({ type: 'string', required: true, nullable: false, example: '12ah34dd56' })
  @IsString()
  @Length(10, 10)
  @Type(() => String)
  public readonly backupCode!: string;
}
