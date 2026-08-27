import { CasinoProviderProposeStatus, CasinoProviderTypeEnum, Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsDate, IsEnum, IsUUID } from 'class-validator';
import { UserMinimalResponse } from 'src/auth/dto/responses/user.minimal.response';
import { PrismaService } from '../../../../libs/common/src';

export class CasinoProviderProposeResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly platformUrl!: string | null;

  @ApiProperty({ type: 'string', enum: CasinoProviderTypeEnum, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly type!: string;

  @ApiProperty({ enum: CasinoProviderProposeStatus, required: true, nullable: false })
  @Expose()
  @IsEnum(CasinoProviderProposeStatus)
  public readonly status!: CasinoProviderProposeStatus;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly creatorId!: string;

  @ApiProperty({ type: () => UserMinimalResponse, required: true, nullable: false })
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly creator!: UserMinimalResponse;

  static prismaSelect() {
    return {
      id: true,
      name: true,
      type: true,
      platformUrl: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      creatorId: true,
      creator: { select: UserMinimalResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['casinoProviderPropose'], 'findUnique'>['select'];
  }
}
