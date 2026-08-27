import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsDate, IsString, IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

export class UserNoteAdminResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Expose()
  @Type(() => String)
  public readonly id!: string;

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

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly note!: string;

  @ApiProperty({ type: 'string', isArray: true, required: true, nullable: false })
  @IsString({ each: true })
  @Expose()
  @Type(() => String)
  public readonly tags!: string[];

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      note: true,
      tags: true,
    } satisfies Prisma.Args<PrismaService['$']['userNote'], 'findUnique'>['select'];
  }
}
