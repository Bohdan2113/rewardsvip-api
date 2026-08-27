import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsEnum, IsUUID } from 'class-validator';
import { PrismaService } from '../../../../libs/common/src';
import { FaqType, Prisma } from '../../../../libs/common/src/prisma/.generated/client';

@Exclude()
export class FaqPublicResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  @Expose()
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Type(() => Date)
  @Expose()
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Type(() => Date)
  @Expose()
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Type(() => String)
  @Expose()
  public readonly title!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Type(() => String)
  @Expose()
  public readonly text!: string;

  @ApiProperty({ enum: FaqType, required: true, nullable: false })
  @IsEnum(FaqType)
  @Type(() => String)
  @Expose()
  public readonly type!: FaqType;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Type(() => Number)
  @Expose()
  public readonly order!: number;

  public static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      title: true,
      text: true,
      type: true,
      order: true,
    } satisfies Prisma.Args<PrismaService['$']['faq'], 'findUnique'>['select'];
  }
}
