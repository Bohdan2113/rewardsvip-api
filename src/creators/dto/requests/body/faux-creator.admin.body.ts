import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString, IsUrl, Matches } from 'class-validator';

export class FauxCreatorAdminBody {
  @ApiProperty({ type: 'string', isArray: false, required: true, nullable: false })
  @Matches(/^[\p{L}\p{N}_]+$/u)
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly username!: string;

  @ApiProperty({ type: 'string', isArray: false, required: false, nullable: true })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly description?: string | null;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: false, nullable: true })
  @IsUrl()
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @Type(() => String)
  public readonly avatarUrl?: string | null;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: false, nullable: true })
  @IsUrl()
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @Type(() => String)
  public readonly kickUrl?: string | null;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: false, nullable: true })
  @IsUrl()
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @Type(() => String)
  public readonly twitchUrl?: string | null;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: false, nullable: true })
  @IsUrl()
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @Type(() => String)
  public readonly twitterUrl?: string | null;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: false, nullable: true })
  @IsUrl()
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @Type(() => String)
  public readonly discordUrl?: string | null;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: false, nullable: true })
  @IsUrl()
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @Type(() => String)
  public readonly youtubeUrl?: string | null;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: false, nullable: true })
  @IsUrl()
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @Type(() => String)
  public readonly instagramUrl?: string | null;

  @ApiProperty({ type: 'string', isArray: true, required: true, nullable: false })
  @IsString({ each: true })
  @Type(() => String)
  public readonly casinos!: string[];
}
