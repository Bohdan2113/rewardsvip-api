import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';

@Exclude()
export class KickPlaybackPublicResponse {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly playbackUrl!: string;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly startTime!: string | null;
}
