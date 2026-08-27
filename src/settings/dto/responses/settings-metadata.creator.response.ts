import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsString } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class SettingsMetadataCreatorResponse {
  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly faviconUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly appleTouchIconUrl!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly metaTitle!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly metaDescription!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly titleSeparator!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly ogImageUrl!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly keywords!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly canonicalUrl!: string | null;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly robotsIndex!: boolean;

  public static prismaSelect() {
    return {
      faviconUrl: true,
      appleTouchIconUrl: true,
      metaTitle: true,
      metaDescription: true,
      titleSeparator: true,
      ogImageUrl: true,
      keywords: true,
      canonicalUrl: true,
      robotsIndex: true,
    } satisfies Prisma.Args<PrismaService['$']['creatorSettingsMetadata'], 'findUnique'>['select'];
  }
}
