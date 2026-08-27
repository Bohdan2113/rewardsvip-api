import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsJWT, IsNotEmpty, IsString } from 'class-validator';

export class OAuthTokenPublicResponse {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  @IsJWT()
  @Expose()
  @Type(() => String)
  public readonly token!: string;
}
