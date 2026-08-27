import { PrismaService } from '@app/common';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, IsUUID, IsUrl } from 'class-validator';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { Decimal } from '../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { SettingsCreatorResponse } from '../../../settings/dto/responses/settings.creator.response';

export class UserShortResponse {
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

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, minimum: 0 })
  @Expose()
  @Type(() => String)
  public readonly experiencePoints!: Decimal;

  @ApiProperty({ type: 'integer', required: true, nullable: false, minimum: 1 })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly experienceLevel!: number;

  @ApiProperty({ type: () => SettingsCreatorResponse, required: true, nullable: false })
  @IsOptional()
  @Expose()
  @Type(() => SettingsCreatorResponse)
  public readonly settings!: SettingsCreatorResponse | null;

  static prismaSelect() {
    return {
      username: true,
      id: true,
      avatarUrl: true,
      experienceLevel: true,
      experiencePoints: true,
      settings: { select: SettingsCreatorResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['user'], 'findUnique'>['select'];
  }
}
