import { LiveStreamCategory, LiveStreamProvider } from '@app/common/prisma/.generated/client';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { nullTransformer } from '@app/common/shared/transformers/null.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsOptional, IsString, IsUrl } from 'class-validator';

export class UpdateLiveStreamSettingsCreatorBody {
  @ApiProperty({ type: 'string', required: false, isArray: false, nullable: true })
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly title?: string | null;

  @ApiProperty({ enum: LiveStreamProvider, required: false, isArray: false, nullable: false })
  @IsEnum(LiveStreamProvider)
  @IsOptional()
  @Type(() => String)
  public readonly primary?: LiveStreamProvider;

  @ApiProperty({ enum: LiveStreamCategory, isArray: true, required: false })
  @IsEnum(LiveStreamCategory, { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly categories?: LiveStreamCategory[];

  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsOptional()
  @IsBoolean()
  @Transform(booleanTransformer)
  public readonly isUnifiedChat?: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsOptional()
  @IsBoolean()
  @Transform(booleanTransformer)
  public readonly isAutoEarning?: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: false, nullable: false })
  @IsOptional()
  @IsBoolean()
  @Transform(booleanTransformer)
  public readonly isRewardsOverlay?: boolean;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: false, nullable: true })
  @IsOptional()
  @IsUrl()
  @Transform(nullTransformer(String))
  public readonly firstBannerLinkUrl?: string | null;

  @ApiProperty({ type: 'string', format: 'binary', required: true, nullable: true })
  public readonly firstBannerImage?: Express.Multer.File | null;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: false, nullable: true })
  @IsOptional()
  @IsUrl()
  @Transform(nullTransformer(String))
  public readonly secondBannerLinkUrl?: string | null;

  @ApiProperty({ type: 'string', format: 'binary', required: true, nullable: true })
  public readonly secondBannerImage?: Express.Multer.File | null;
}
