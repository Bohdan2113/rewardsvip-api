import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';

export class ComingSoonSubscribeBody {
  @ApiProperty({ type: 'string', required: true, nullable: false, example: 'user@rewards.vip' })
  @IsEmail()
  @IsString()
  @Type(() => String)
  public readonly email!: string;

  @ApiProperty({ type: 'string', required: false, nullable: true, example: '@liksonic' })
  @IsOptional()
  @MaxLength(30)
  @IsString()
  public readonly telegram?: string;

  @ApiProperty({ type: 'string', required: false, nullable: true, example: 'L1ksonic' })
  @IsOptional()
  @MaxLength(30)
  @IsString()
  public readonly discord?: string;

  @ApiProperty({ type: 'string', format: 'redirect', required: false, nullable: true, example: 'YouTube Promotion' })
  @IsOptional()
  @MaxLength(100)
  @IsString()
  public readonly redirect?: string;
}
