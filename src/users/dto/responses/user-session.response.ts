import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsString, IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class UserSessionResponse {
  @ApiProperty()
  @IsUUID('all')
  @Expose()
  public readonly id!: string;

  @ApiProperty()
  @IsString()
  @Expose()
  public readonly browser!: string;

  @ApiProperty()
  @IsString()
  @Expose()
  public readonly device!: string;

  @ApiProperty()
  @IsString()
  @Expose()
  public readonly country!: string;

  @ApiProperty()
  @IsString()
  @Expose()
  public readonly city!: string;

  static prismaSelect() {
    return {
      id: true,
      browser: true,
      device: true,
      country: true,
      city: true,
    } satisfies Prisma.Args<PrismaService['$']['userSession'], 'findUnique'>['select'];
  }
}
