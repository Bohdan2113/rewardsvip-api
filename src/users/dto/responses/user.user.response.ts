import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsEmail, IsEnum, IsInt, IsNotEmpty, IsString, ValidateNested } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import {
  AdminPermission,
  Prisma,
  StaffStatus,
  UserReference,
} from '../../../../libs/common/src/prisma/.generated/client';
import { UserAchievementUserResponse } from '../../../achievements/dto/response/user-achievement.user.response';
import { StaffUserResponse } from '../../../staffs/dto/responses/staff.user.response';
import { OAuthCommonResponse } from '../../../auth/dto/responses/oauth.common.response';
import { UserSessionResponse } from './user-session.response';
import { UserPublicResponse } from './user.public.response';

export class UserUserResponse extends UserPublicResponse {
  @ApiProperty()
  @IsEmail()
  @Expose()
  public readonly email!: string | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsNotEmpty()
  @IsString()
  @Expose()
  public readonly walletUsdtERC20!: string | null;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @IsNotEmpty()
  @IsString()
  @Expose()
  public readonly walletUsdtTRC20!: string | null;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly isApproved!: boolean;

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

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly passwordSet!: boolean;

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

  @ApiProperty({ enum: UserReference, required: true, nullable: false })
  @IsEnum(UserReference)
  @Expose()
  @Type(() => String)
  public readonly reference!: UserReference;

  @ApiProperty({ enum: AdminPermission, isArray: true })
  @IsEnum(AdminPermission, { each: true })
  @Expose()
  public readonly adminPermissions!: AdminPermission[];

  @ApiProperty({ type: 'integer', required: true, nullable: false, minimum: 1 })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly experienceLevel!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, minimum: 0 })
  @Expose()
  @Type(() => String)
  public readonly experiencePoints!: Decimal;

  @ApiProperty({ type: () => UserAchievementUserResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => UserAchievementUserResponse)
  public readonly userAchievements!: UserAchievementUserResponse[];

  @ApiProperty({ type: () => StaffUserResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => StaffUserResponse)
  public readonly staffsMember!: StaffUserResponse[];

  @ApiProperty({ type: () => OAuthCommonResponse, isArray: true })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => OAuthCommonResponse)
  public readonly oauthTokens!: OAuthCommonResponse[];

  @ApiProperty({ type: () => UserSessionResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => UserSessionResponse)
  public readonly sessions!: UserSessionResponse[];

  static prismaSelect() {
    return {
      ...UserPublicResponse.prismaSelect(),

      email: true,
      emailVerified: true,
      policyAgreed: true,
      passwordSet: true,
      walletUsdtERC20: true,
      walletUsdtTRC20: true,
      experienceLevel: true,
      experiencePoints: true,
      isApproved: true,
      onboardingCompleted: true,
      reference: true,
      adminPermissions: true,
      twoFactorEmailEnabled: true,
      twoFactorToptEnabled: true,
      userAchievements: { select: UserAchievementUserResponse.prismaSelect() },
      staffsMember: { where: { status: StaffStatus.ACTIVE }, select: StaffUserResponse.prismaSelect() },
      oauthTokens: { select: OAuthCommonResponse.prismaSelect() },
      sessions: { select: UserSessionResponse.prismaSelect(), where: { isDeleted: false } },
    } satisfies Prisma.Args<PrismaService['$']['user'], 'findUnique'>['select'];
  }
}
