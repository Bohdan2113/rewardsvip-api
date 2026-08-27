import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsHexColor, IsNotEmpty, IsOptional, IsString, IsUrl, Length, Matches } from 'class-validator';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';
import { nullTransformer } from '../../../../../libs/common/src/shared/transformers/null.transformer';

export class UpdateSettingsCreatorBody {
  @ApiProperty({
    type: 'boolean',
    required: false,
    nullable: false,
    description: 'Change maintance mode on creator page',
  })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly maintanceMode?: boolean;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: false,
    description: 'Site slug on creator page',
  })
  @Matches(/^[A-Za-z0-9-]+$/, { message: 'You can use a-z, 0-9 and hyphens' })
  @Length(2, 20)
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly siteSlug?: string;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
    description: 'Site title on creator page',
  })
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteTitle?: string | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
    description: 'Site description on creator page',
  })
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteDescription?: string | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
    description: 'Site description on creator page',
  })
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteCallToActionText?: string | null;

  @ApiProperty({
    type: 'string',
    format: 'hex',
    required: false,
    nullable: false,
    description: 'Site primary color in HEX format on creator page',
  })
  @IsHexColor()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly sitePrimaryColor?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteIcon?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteWallpaper?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteBanner?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly casesBanner?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly offersBanner?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly storesBanner?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly wagersBanner?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly eventsBanner?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly questsBanner?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly rafflesBanner?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly defaultBanner?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly homepageBanner?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on creator page',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly leaderboardsBanner?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    format: 'uri',
    required: false,
    nullable: true,
    description: 'Send NULL instead of url to delete link on creator page',
  })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly kickUrl?: string | null;

  @ApiProperty({
    type: 'string',
    format: 'uri',
    required: false,
    nullable: true,
    description: 'Send NULL instead of url to delete link on creator page',
  })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly twitchUrl?: string | null;

  @ApiProperty({
    type: 'string',
    format: 'uri',
    required: false,
    nullable: true,
    description: 'Send NULL instead of url to delete link on creator page',
  })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly discordUrl?: string | null;

  @ApiProperty({
    type: 'string',
    format: 'uri',
    required: false,
    nullable: true,
    description: 'Send NULL instead of url to delete link on creator page',
  })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly twitterUrl?: string | null;

  @ApiProperty({
    type: 'string',
    format: 'uri',
    required: false,
    nullable: true,
    description: 'Send NULL instead of url to delete link on creator page',
  })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly youtubeUrl?: string | null;

  @ApiProperty({
    type: 'string',
    format: 'uri',
    required: false,
    nullable: true,
    description: 'Send NULL instead of url to delete link on creator page',
  })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly instagramUrl?: string | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: false,
    description: 'Site block one title',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteBlockOneTitle?: string;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: false,
    description: 'Site block one subtitle',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteBlockOneSubtitle?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on block one',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteBlockOneIcon?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: false,
    description: 'Site block two title',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteBlockTwoTitle?: string;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: false,
    description: 'Site block two subtitle',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteBlockTwoSubtitle?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on block two',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteBlockTwoIcon?: Express.Multer.File | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: false,
    description: 'Site block three title',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteBlockThreeTitle?: string;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: false,
    description: 'Site block three subtitle',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteBlockThreeSubtitle?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    nullable: true,
    description: 'Send NULL instead of file to delete image on block three',
  })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly siteBlockThreeIcon?: Express.Multer.File | null;
}
