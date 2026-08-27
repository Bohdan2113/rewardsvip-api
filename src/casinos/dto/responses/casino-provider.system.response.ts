import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class CasinoProviderSystemResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ type: 'string', required: false, nullable: true, example: 'STAKE' })
  @Expose()
  @Type(() => String)
  public readonly default!: string;

  @ApiProperty({ type: 'string', required: false, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly providerImage!: string | null;

  static prismaSelect() {
    return {
      id: true,
      name: true,
      default: true,
      providerImage: true,
    } satisfies Prisma.Args<PrismaService['$']['casinoProvider'], 'findUnique'>['select'];
  }
}
