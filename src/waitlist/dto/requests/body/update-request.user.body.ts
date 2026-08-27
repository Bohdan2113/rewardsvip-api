import { WaitlistStatus } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateRequestAdminBody {
  @ApiProperty({ type: 'string', enum: WaitlistStatus })
  @IsEnum(WaitlistStatus)
  @IsOptional()
  public readonly status?: WaitlistStatus;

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
