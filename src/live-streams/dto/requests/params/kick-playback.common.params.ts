import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { Matches } from 'class-validator';

export class KickPlaybackCommonParams {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Matches(/^[a-zA-Z0-9_@-]{1,25}$/)
  @Type(() => String)
  public readonly slug!: string;
}
