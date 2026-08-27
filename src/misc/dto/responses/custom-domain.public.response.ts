import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsString, IsUUID, IsUrl } from 'class-validator';

@Exclude()
export class CustomDomainPublicResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly creatorId!: string;

  @ApiProperty({ type: 'string' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly creatorSlug!: string;

  @ApiProperty({ type: 'string' })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly creatorUsername!: string;

  @ApiProperty({ type: 'string', format: 'uri' })
  @IsUrl()
  @Expose()
  @Type(() => String)
  public readonly domain!: string;
}
