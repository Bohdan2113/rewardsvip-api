import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsHexColor, IsOptional, IsString, IsUrl } from 'class-validator';
import { SettingsMetadataCreatorResponse } from 'src/settings/dto/responses/settings-metadata.creator.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class SettingsCreatorResponse {
  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly maintanceMode!: boolean;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly siteSlug!: string;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsOptional()
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly siteTitle!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsOptional()
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly siteDescription!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsOptional()
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly siteCallToActionText!: string | null;

  @ApiProperty({ type: 'string', format: 'hex', required: true, nullable: false })
  @IsHexColor()
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly sitePrimaryColor!: string;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly siteIconUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly siteWallpaperUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly siteBannerUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly casesBannerUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly offersBannerUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly storesBannerUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly wagersBannerUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly eventsBannerUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly questsBannerUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly rafflesBannerUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly defaultBannerUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly homepageBannerUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly leaderboardsBannerUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly kickUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly twitchUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly discordUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly youtubeUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly twitterUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly instagramUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly siteBlockOneTitle!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly siteBlockOneSubtitle!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly siteBlockOneIconUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly siteBlockTwoTitle!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly siteBlockTwoSubtitle!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly siteBlockTwoIconUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly siteBlockThreeTitle!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly siteBlockThreeSubtitle!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly siteBlockThreeIconUrl!: string | null;

  @ApiProperty({ type: () => SettingsMetadataCreatorResponse, required: true, nullable: true })
  @Expose()
  @Type(() => SettingsMetadataCreatorResponse)
  public readonly metadata!: SettingsMetadataCreatorResponse;

  public static prismaSelect() {
    return {
      maintanceMode: true,
      siteSlug: true,
      siteTitle: true,
      siteDescription: true,
      siteCallToActionText: true,
      sitePrimaryColor: true,
      siteIconUrl: true,
      siteWallpaperUrl: true,
      siteBannerUrl: true,
      casesBannerUrl: true,
      offersBannerUrl: true,
      storesBannerUrl: true,
      wagersBannerUrl: true,
      eventsBannerUrl: true,
      questsBannerUrl: true,
      rafflesBannerUrl: true,
      defaultBannerUrl: true,
      homepageBannerUrl: true,
      leaderboardsBannerUrl: true,
      kickUrl: true,
      twitchUrl: true,
      discordUrl: true,
      youtubeUrl: true,
      twitterUrl: true,
      instagramUrl: true,
      siteBlockOneTitle: true,
      siteBlockOneSubtitle: true,
      siteBlockOneIconUrl: true,
      siteBlockTwoTitle: true,
      siteBlockTwoSubtitle: true,
      siteBlockTwoIconUrl: true,
      siteBlockThreeTitle: true,
      siteBlockThreeSubtitle: true,
      siteBlockThreeIconUrl: true,
      metadata: { select: SettingsMetadataCreatorResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['creatorSettings'], 'findUnique'>['select'];
  }
}
