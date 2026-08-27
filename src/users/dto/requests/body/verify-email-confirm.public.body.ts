import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsJWT } from 'class-validator';

export class VerifyEmailConfirmPrivateBody {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsJWT()
  @Type(() => String)
  public readonly jwt!: string;
}
