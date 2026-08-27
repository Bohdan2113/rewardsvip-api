import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { nullTransformer } from '@app/common/shared/transformers/null.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, IsUrl } from 'class-validator';

export class UpdateSettingsMetadataCreatorBody {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly favicon?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly appleTouchIcon?: Express.Multer.File | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly metaTitle?: string | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly metaDescription?: string | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly titleSeparator?: string | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly ogImage?: Express.Multer.File | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly keywords?: string | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly canonicalUrl?: string | null;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly robotsIndex?: boolean;
}
