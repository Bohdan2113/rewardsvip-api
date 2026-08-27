import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsString, IsUrl } from 'class-validator';

export class StreamTokenPublicBody {
  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: false })
  @IsString()
  @IsNotEmpty()
  @IsUrl({ require_protocol: true, protocols: ['http', 'https'] })
  @Type(() => String)
  public readonly playbackUrl!: string;
}
