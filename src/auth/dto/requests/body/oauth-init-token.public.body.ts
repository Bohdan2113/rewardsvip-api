import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsUrl } from 'class-validator';
import { UserReference, UserRole } from '../../../../../libs/common/src/prisma/.generated/enums';

export class OAuthInitStatePublicBody {
  @ApiProperty({
    enum: UserRole,
    required: true,
    nullable: false,
    title: 'Source of login',
    default: UserRole.USER,
  })
  @IsEnum(UserRole)
  @Type(() => String)
  public readonly source!: UserRole;

  @ApiProperty({
    enum: UserReference,
    required: true,
    nullable: false,
    title: 'Reference of login',
    default: UserReference.SITE_DIRECT,
  })
  @IsEnum(UserReference)
  @Type(() => String)
  public readonly reference: UserReference = UserReference.SITE_DIRECT;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: false,
    title: 'Redirect to this URL after OAuth',
    example: process.env.APP_FE_ORIGIN,
  })
  @IsUrl({
    require_tld: false,
    host_whitelist:
      process.env.NODE_ENV === 'production'
        ? [
            new URL(process.env.APP_BE_ORIGIN).host,
            new URL(process.env.APP_FE_ORIGIN).host,
            new URL(process.env.APP_FE_ORIGIN_ADMIN).host,
            new URL(process.env.APP_FE_LANDING_ORIGIN).host,
          ]
        : undefined,
  })
  @IsOptional()
  @Type(() => String)
  public readonly redirectUrl?: string;
}
