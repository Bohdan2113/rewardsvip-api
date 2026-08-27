import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsString, IsUrl } from 'class-validator';

@Exclude()
export class StreamTokenPublicResponse {
  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: false })
  @IsString()
  @IsUrl()
  @Expose()
  @Type(() => String)
  public readonly url!: string;
}
