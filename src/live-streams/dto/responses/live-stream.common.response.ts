import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsBoolean, IsDate, IsEnum, IsInt, IsString, IsUUID, IsUrl, ValidateNested } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { LiveStreamProvider, Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { LiveStreamSettingsPublicResponse } from './live-stream-settings.public.response';

@Exclude()
export class LiveStreamCommonResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, isArray: false, nullable: false })
  @Expose()
  @IsUUID('all')
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', isArray: false, required: true, nullable: false })
  @Expose()
  @IsDate()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', isArray: false, required: true, nullable: false })
  @Expose()
  @IsDate()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ enum: LiveStreamProvider, isArray: false, required: true, nullable: true })
  @Expose()
  @IsEnum(LiveStreamProvider)
  @Type(() => String)
  public readonly provider!: LiveStreamProvider;

  @ApiProperty({ type: 'string', isArray: false, required: true, nullable: true })
  @Expose()
  @IsString()
  @Type(() => String)
  public readonly slug!: string;

  @ApiProperty({ type: 'string', required: true, isArray: false, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly title!: string;

  @ApiProperty({ type: 'string', required: true, isArray: false, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly language!: string;

  @ApiProperty({ type: 'string', format: 'uri', isArray: false, required: true, nullable: false })
  @Expose()
  @IsUrl()
  @Type(() => String)
  public readonly thumbnailUrl!: string;

  @ApiProperty({ type: 'boolean', isArray: false, required: true, nullable: false })
  @Expose()
  @IsBoolean()
  @Type(() => Boolean)
  public readonly isLive!: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: true, nullable: false })
  @Expose()
  @IsBoolean()
  @Type(() => Boolean)
  public readonly isMature!: boolean;

  @ApiProperty({ type: 'boolean', isArray: false, required: true, nullable: false })
  @Expose()
  @IsBoolean()
  @Type(() => Boolean)
  public readonly isCasino!: boolean;

  @ApiProperty({ type: 'string', isArray: true, required: true, nullable: false })
  @Expose()
  @IsString({ each: true })
  @Type(() => String)
  public readonly tags!: string[];

  @ApiProperty({ type: 'integer', isArray: false, required: true, nullable: false })
  @Expose()
  @IsInt()
  @Type(() => Number)
  public readonly viewersCount!: number;

  @ApiProperty({ type: () => LiveStreamSettingsPublicResponse, isArray: false, required: true, nullable: false })
  @Expose()
  @ValidateNested()
  @Type(() => LiveStreamSettingsPublicResponse)
  public readonly settings!: LiveStreamSettingsPublicResponse | null;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      provider: true,
      slug: true,
      title: true,
      language: true,
      thumbnailUrl: true,
      isLive: true,
      isMature: true,
      isCasino: true,
      tags: true,
      viewersCount: true,
      settings: { select: LiveStreamSettingsPublicResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['liveStream'], 'findUnique'>['select'];
  }
}
