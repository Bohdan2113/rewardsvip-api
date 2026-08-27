import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsString } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { ProviderEnum } from '../../../../libs/common/src/prisma/.generated/enums';

export class OAuthCommonResponse {
  @ApiProperty({ enum: ProviderEnum })
  @IsEnum(ProviderEnum)
  @Expose()
  public readonly provider!: ProviderEnum;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly accountSlug!: string | null;

  @ApiProperty()
  @IsBoolean()
  @Expose()
  public readonly isFaux!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  public readonly isVerified!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  public readonly streamOnline!: boolean;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @IsInt()
  @Expose()
  public readonly streamSubscribers!: number;

  static prismaSelect() {
    return {
      provider: true,
      accountSlug: true,
      isFaux: true,
      isVerified: true,
      streamOnline: true,
      streamSubscribers: true,
    } satisfies Prisma.Args<PrismaService['$']['oAuthToken'], 'findUnique'>['select'];
  }
}
