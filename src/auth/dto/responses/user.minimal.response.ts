import { ApiProperty, PickType } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUUID, IsUrl } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma, UserRole } from '../../../../libs/common/src/prisma/.generated/client';
import { SettingsCreatorResponse } from '../../../settings/dto/responses/settings.creator.response';
import { UserCommonResponse } from './user.common.response';

export class UserMinimalResponse extends PickType(UserCommonResponse, ['id', 'username', 'avatarUrl']) {
  @ApiProperty()
  @IsUUID('all')
  @Expose()
  public readonly id!: string;

  @ApiProperty()
  @IsString()
  @Expose()
  public readonly username!: string;

  @ApiProperty()
  @IsUrl()
  @Expose()
  public readonly avatarUrl!: string | null;

  @ApiProperty({ type: 'string', format: 'uri', required: true, nullable: true })
  @IsUrl()
  @Expose()
  @Type(() => String)
  public readonly customDomain!: string | null;

  @ApiProperty({ enum: UserRole, isArray: true })
  @IsEnum(UserRole, { each: true })
  @Expose()
  public readonly roles!: UserRole[];

  @ApiProperty({ type: () => SettingsCreatorResponse, required: true, nullable: false })
  @IsOptional()
  @Expose()
  @Type(() => SettingsCreatorResponse)
  public readonly settings!: SettingsCreatorResponse | null;

  static prismaSelect() {
    return {
      id: true,
      username: true,
      avatarUrl: true,
      customDomain: true,
      roles: true,
      settings: { select: SettingsCreatorResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['user'], 'findUnique'>['select'];
  }
}
