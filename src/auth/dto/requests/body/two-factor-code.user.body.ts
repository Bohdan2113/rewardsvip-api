import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class TwoFactorCodeBody {
  @ApiProperty({ type: 'string', required: true, nullable: false, example: '123456' })
  @IsString()
  @Length(6, 6)
  @Type(() => String)
  public readonly code!: string;
}
