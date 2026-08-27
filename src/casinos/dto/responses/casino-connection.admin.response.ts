import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsString } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { CasinoConnectionCreatorResponse } from './casino-connection.creator.response';

export class CasinoConnectionAdminResponse extends CasinoConnectionCreatorResponse {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly apiToken!: string;

  static prismaSelect() {
    return {
      ...CasinoConnectionCreatorResponse.prismaSelect(),
      apiToken: true,
    } satisfies Prisma.Args<PrismaService['$']['casinoConnection'], 'findUnique'>['select'];
  }
}
