import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsInt, ValidateNested } from 'class-validator';
import { DateTime } from 'luxon';
import { OAuthCommonResponse } from 'src/auth/dto/responses/oauth.common.response';
import { LiveStreamCommonResponse } from 'src/live-streams/dto/responses/live-stream.common.response';
import { SettingsCreatorResponse } from 'src/settings/dto/responses/settings.creator.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { StoreCommonResponse } from '../../../auth/dto/responses/store.common.response';
import { UserPublicResponse } from '../../../users/dto/responses/user.public.response';
import { CreatorStatisticPublicResponse } from './creator-statistic.public.response';

export class CreatorPublicResponse extends UserPublicResponse {
  @ApiProperty({ type: () => OAuthCommonResponse, isArray: true })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => OAuthCommonResponse)
  public readonly oauthTokens!: OAuthCommonResponse[];

  @ApiProperty({ type: () => LiveStreamCommonResponse, isArray: true, required: true, nullable: false })
  @Expose()
  @Type(() => LiveStreamCommonResponse)
  public readonly liveStreams!: LiveStreamCommonResponse[];

  @ApiProperty({ type: () => CreatorStatisticPublicResponse, required: true, nullable: false })
  @Expose()
  @Type(() => CreatorStatisticPublicResponse)
  public readonly creatorStatistic!: CreatorStatisticPublicResponse | null;

  @ApiProperty({ type: () => StoreCommonResponse, required: true, nullable: true })
  @Expose()
  @Type(() => StoreCommonResponse)
  public readonly store!: StoreCommonResponse | null;

  @ApiProperty({ type: () => SettingsCreatorResponse, required: true, nullable: false })
  @Expose()
  @Type(() => SettingsCreatorResponse)
  public readonly settings!: SettingsCreatorResponse | null;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  public readonly isLive!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  public readonly isFaux!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  public readonly isApproved!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  public readonly isKickPartner!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  public readonly isTwitchPartner!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  public readonly isCasinoPartner!: boolean;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @IsInt()
  @Expose()
  public readonly subscribersExternalCount!: number;

  static prismaSelect(userId?: string) {
    return {
      ...UserPublicResponse.prismaSelect(),

      isLive: true,
      isFaux: true,
      isApproved: true,
      isKickPartner: true,
      isTwitchPartner: true,
      isCasinoPartner: true,
      subscribersExternalCount: true,
      store: { select: StoreCommonResponse.prismaSelect() },
      settings: { select: SettingsCreatorResponse.prismaSelect() },
      oauthTokens: { select: OAuthCommonResponse.prismaSelect() },
      liveStreams: {
        take: 2,
        distinct: ['creatorId', 'provider'],
        select: LiveStreamCommonResponse.prismaSelect(),
        orderBy: [{ isLive: 'desc' }, { createdAt: 'desc' }],
        where: { createdAt: { gte: DateTime.now().minus({ week: 1 }).toJSDate() } },
      },
      creatorStatistic: { select: CreatorStatisticPublicResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['user'], 'findUnique'>['select'];
  }
}
