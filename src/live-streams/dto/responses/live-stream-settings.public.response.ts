import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsString, IsUrl, IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { LiveStreamCategory, LiveStreamProvider, Prisma } from '../../../../libs/common/src/prisma/.generated/client';

@Exclude()
export class LiveStreamSettingsPublicResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', required: true, isArray: false, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly title!: string | null;

  @ApiProperty({ enum: LiveStreamProvider, required: true, isArray: false, nullable: false })
  @IsEnum(LiveStreamProvider)
  @Expose()
  @Type(() => String)
  public readonly primary!: LiveStreamProvider;

  @ApiProperty({ enum: LiveStreamCategory, isArray: true, required: true, nullable: false })
  @IsEnum(LiveStreamCategory, { each: true })
  @Expose()
  @Type(() => String)
  public readonly categories!: LiveStreamCategory[];

  @ApiProperty({ type: 'boolean', isArray: false, required: true, nullable: false })
  @Expose()
  @IsBoolean()
  @Type(() => Boolean)
  public readonly isUnifiedChat!: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: true, nullable: false })
  @Expose()
  @IsBoolean()
  @Type(() => Boolean)
  public readonly isAutoEarning!: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: true, nullable: false })
  @Expose()
  @IsBoolean()
  @Type(() => Boolean)
  public readonly isNativePlayer!: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: true, nullable: false })
  @Expose()
  @IsBoolean()
  @Type(() => Boolean)
  public readonly isRewardsOverlay!: boolean;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: true, nullable: true })
  @Expose()
  @IsUrl()
  @Type(() => String)
  public readonly firstBannerLinkUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: true, nullable: true })
  @Expose()
  @IsUrl()
  @Type(() => String)
  public readonly firstBannerImageUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: true, nullable: true })
  @Expose()
  @IsUrl()
  @Type(() => String)
  public readonly secondBannerLinkUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: true, nullable: true })
  @Expose()
  @IsUrl()
  @Type(() => String)
  public readonly secondBannerImageUrl!: string | null;

  static prismaSelect() {
    return {
      id: true,
      title: true,
      primary: true,
      categories: true,
      isUnifiedChat: true,
      isAutoEarning: true,
      isNativePlayer: true,
      isRewardsOverlay: true,
      firstBannerLinkUrl: true,
      firstBannerImageUrl: true,
      secondBannerLinkUrl: true,
      secondBannerImageUrl: true,
    } satisfies Prisma.Args<PrismaService['$']['liveStreamSettings'], 'findUnique'>['select'];
  }
}
