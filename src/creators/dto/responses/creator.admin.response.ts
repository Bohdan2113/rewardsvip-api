import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, ValidateNested } from 'class-validator';
import { CasinoConnectionAdminResponse } from 'src/casinos/dto/responses/casino-connection.admin.response';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { SettingsCreatorResponse } from '../../../settings/dto/responses/settings.creator.response';
import { UserNoteAdminResponse } from '../../../users/dto/responses/user-note.admin.response';
import { CreatorStatisticCreatorResponse } from './creator-statistic.creator.response';
import { CreatorPublicResponse } from './creator.public.response';

export class CreatorAdminResponse extends CreatorPublicResponse {
  @ApiProperty({ type: () => SettingsCreatorResponse, required: true, nullable: false })
  @IsOptional()
  @Expose()
  @Type(() => SettingsCreatorResponse)
  public readonly settings!: SettingsCreatorResponse | null;

  @ApiProperty({ type: () => UserNoteAdminResponse, isArray: true, required: true, nullable: false })
  @ValidateNested({ each: true })
  @Expose()
  @Type(() => UserNoteAdminResponse)
  public readonly notes!: UserNoteAdminResponse[];

  @ApiProperty({ type: () => CreatorStatisticCreatorResponse, required: true, nullable: false })
  @Expose()
  @Type(() => CreatorStatisticCreatorResponse)
  public readonly creatorStatistic!: CreatorStatisticCreatorResponse | null;

  @ApiProperty({ type: () => CasinoConnectionAdminResponse, isArray: true, required: true, nullable: false })
  @IsOptional()
  @Expose()
  @Type(() => CasinoConnectionAdminResponse)
  public readonly casinoConnections!: CasinoConnectionAdminResponse[];

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  public readonly isDeleted!: boolean;

  @ApiProperty({ type: 'string', format: 'password', required: true, nullable: true })
  @IsString()
  @Expose()
  public readonly passwordFaux!: string | null;

  static prismaSelect() {
    return {
      ...CreatorPublicResponse.prismaSelect(),

      isDeleted: true,
      passwordFaux: true,
      settings: { select: SettingsCreatorResponse.prismaSelect() },
      creatorStatistic: { select: CreatorStatisticCreatorResponse.prismaSelect() },
      casinoConnections: { select: CasinoConnectionAdminResponse.prismaSelect() },
      notes: {
        select: UserNoteAdminResponse.prismaSelect(),
        orderBy: { createdAt: Prisma.SortOrder.desc },
        where: { subscriptionId: null },
      },
    } satisfies Prisma.Args<PrismaService['$']['user'], 'findUnique'>['select'];
  }
}
