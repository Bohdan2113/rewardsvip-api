import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class StreamTokenPublicParams {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsString()
  @IsNotEmpty()
  // Kick slugs are lowercase alphanumerics, underscores and hyphens — also guards the URL we build.
  @Matches(/^[a-zA-Z0-9_-]+$/)
  @Type(() => String)
  public readonly slug!: string;
}
