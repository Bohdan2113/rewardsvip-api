import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsDate, IsEnum, IsInt, IsOptional, IsString, IsUUID, IsUrl, ValidateNested } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma, UserRole } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { OAuthCommonResponse } from '../../../auth/dto/responses/oauth.common.response';
import { StoreCommonResponse } from '../../../auth/dto/responses/store.common.response';
import { CasinoConnectionCreatorResponse } from '../../../casinos/dto/responses/casino-connection.creator.response';
import { SettingsCreatorResponse } from '../../../settings/dto/responses/settings.creator.response';

export class UserPublicResponse {
  @ApiProperty()
  @IsUUID('all')
  @Expose()
  public readonly id!: string;

  @ApiProperty()
  @IsDate()
  @Expose()
  public readonly createdAt!: Date;

  @ApiProperty()
  @IsDate()
  @Expose()
  public readonly updatedAt!: Date;

  @ApiProperty()
  @Expose()
  public readonly lastLoginAt!: Date;

  @ApiProperty()
  @IsString()
  @Expose()
  public readonly username!: string;

  @ApiProperty()
  @IsUrl()
  @Expose()
  public readonly avatarUrl!: string | null;

  @ApiProperty()
  @IsBoolean()
  @Expose()
  public readonly isOnline!: boolean;

  @ApiProperty({ type: 'integer', required: true, nullable: false, minimum: 1 })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly experienceLevel!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, minimum: 0 })
  @Expose()
  @Type(() => String)
  public readonly experiencePoints!: Decimal;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @Expose()
  @Type(() => String)
  public readonly customDomain!: string | null;

  @ApiProperty({ enum: UserRole, isArray: true })
  @IsEnum(UserRole, { each: true })
  @Expose()
  public readonly roles!: UserRole[];

  @ApiProperty()
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => OAuthCommonResponse)
  public readonly oauthTokens!: OAuthCommonResponse[];

  @ApiProperty({ type: () => CasinoConnectionCreatorResponse, isArray: true, required: true, nullable: false })
  @IsOptional()
  @Expose()
  @Type(() => CasinoConnectionCreatorResponse)
  public readonly casinoConnections!: CasinoConnectionCreatorResponse[];

  @ApiProperty({ type: () => OAuthCommonResponse, isArray: true })
  @Expose()
  @Type(() => StoreCommonResponse)
  public readonly store!: StoreCommonResponse | null;

  @ApiProperty({ type: () => SettingsCreatorResponse, required: true, nullable: false })
  @IsOptional()
  @Expose()
  @Type(() => SettingsCreatorResponse)
  public readonly settings!: SettingsCreatorResponse | null;

  static prismaSelect(userId?: string) {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      lastLoginAt: true,
      username: true,
      avatarUrl: true,
      isOnline: true,
      experienceLevel: true,
      experiencePoints: true,
      customDomain: true,
      roles: true,
      oauthTokens: { select: OAuthCommonResponse.prismaSelect() },
      casinoConnections: { select: CasinoConnectionCreatorResponse.prismaSelect() },
      store: { select: StoreCommonResponse.prismaSelect() },
      settings: { select: SettingsCreatorResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['user'], 'findUnique'>['select'];
  }
}
