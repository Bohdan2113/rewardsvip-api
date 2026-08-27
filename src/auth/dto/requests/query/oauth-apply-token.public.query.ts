import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsJWT, IsNotEmpty, IsString } from 'class-validator';

export class OAuthApplyTokenPublicQuery {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  @IsJWT()
  @Type(() => String)
  public readonly token!: string;
}
