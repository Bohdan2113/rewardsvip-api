import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateRequestUserBody {
  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly kickUsername!: string | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly twitchUsername!: string | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly youtubeUsername!: string | null;
}
