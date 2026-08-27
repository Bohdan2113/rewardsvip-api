import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  IsUrl,
  ValidateNested,
} from 'class-validator';
import { UserSessionResponse } from 'src/users/dto/responses/user-session.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { AdminPermission, Prisma, UserReference, UserRole } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { CasinoConnectionCreatorResponse } from '../../../casinos/dto/responses/casino-connection.creator.response';
import { SettingsCreatorResponse } from '../../../settings/dto/responses/settings.creator.response';
import { OAuthCommonResponse } from './oauth.common.response';
import { StoreCommonResponse } from './store.common.response';

export class UserCommonResponse {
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
  @Expose()
  public readonly sessionVersion!: number;

  @ApiProperty()
  @IsString()
  @Expose()
  public readonly username!: string;

  @ApiProperty()
  @IsUrl()
  @Expose()
  public readonly avatarUrl!: string | null;

  @ApiProperty()
  @IsEmail()
  @Expose()
  public readonly email!: string | null;

  @ApiProperty()
  @IsBoolean()
  @Expose()
  public readonly emailVerified!: boolean;

  @ApiProperty()
  @IsBoolean()
  @Expose()
  public readonly policyAgreed!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly onboardingCompleted!: boolean;

  @ApiProperty()
  @IsBoolean()
  @Expose()
  public readonly isOnline!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Exclude()
  @Type(() => Boolean)
  public readonly isDeveloper!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Exclude()
  @Type(() => Boolean)
  public readonly isApproved!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Exclude()
  @Type(() => Boolean)
  public readonly isDeleted!: boolean;

  @ApiProperty({ type: 'integer', required: true, nullable: false, minimum: 1 })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly experienceLevel!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, minimum: 0 })
  @Expose()
  @Type(() => String)
  public readonly experiencePoints!: Decimal;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly twoFactorEmailEnabled!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly twoFactorToptEnabled!: boolean;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @Expose()
  @Type(() => String)
  public readonly customDomain!: string | null;

  @ApiProperty({ enum: UserReference, required: true, nullable: false })
  @IsEnum(UserReference)
  @Expose()
  @Type(() => String)
  public readonly reference!: UserReference;

  @ApiProperty({ enum: UserRole, isArray: true })
  @IsEnum(UserRole, { each: true })
  @Expose()
  public readonly roles!: UserRole[];

  @ApiProperty({ enum: AdminPermission, isArray: true })
  @IsEnum(AdminPermission, { each: true })
  @Expose()
  public readonly adminPermissions!: AdminPermission[];

  @ApiProperty({ type: () => OAuthCommonResponse })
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

  @ApiProperty({ type: () => UserSessionResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => UserSessionResponse)
  public readonly sessions!: UserSessionResponse[];

  static prismaSelect(userId?: string) {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      lastLoginAt: true,
      sessionVersion: true,
      username: true,
      avatarUrl: true,
      email: true,
      emailVerified: true,
      policyAgreed: true,
      onboardingCompleted: true,
      isOnline: true,
      isDeveloper: true,
      isApproved: true,
      isDeleted: true,
      experienceLevel: true,
      experiencePoints: true,
      customDomain: true,
      reference: true,
      roles: true,
      adminPermissions: true,
      twoFactorEmailEnabled: true,
      twoFactorToptEnabled: true,
      oauthTokens: { select: OAuthCommonResponse.prismaSelect() },
      casinoConnections: { select: CasinoConnectionCreatorResponse.prismaSelect() },
      store: { select: StoreCommonResponse.prismaSelect() },
      settings: { select: SettingsCreatorResponse.prismaSelect() },
      sessions: { select: UserSessionResponse.prismaSelect(), where: { isDeleted: false } },
    } satisfies Prisma.Args<PrismaService['$']['user'], 'findUnique'>['select'];
  }
}
