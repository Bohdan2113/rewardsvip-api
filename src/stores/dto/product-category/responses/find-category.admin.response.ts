import { Prisma, StoreCategoryDefault } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class StoreCategoryAdminResponse {
  @ApiProperty({ example: 1 })
  @Expose()
  public readonly id!: string;

  @ApiProperty({ example: 'blue-widget-3000-FZoj5S' })
  @Expose()
  public readonly slug!: string;

  @ApiProperty({ example: 'Blue Widget 3000' })
  @Expose()
  public readonly name!: string;

  @ApiProperty({ enum: StoreCategoryDefault, required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly default!: StoreCategoryDefault | null;

  @Expose()
  public readonly createdAt!: Date;

  @ApiProperty({ example: '2025-07-07T10:11:05.001Z' })
  @Expose()
  public readonly updatedAt!: Date;

  static prismaSelect() {
    return {
      id: true,
      name: true,
      slug: true,
      default: true,
      createdAt: true,
      updatedAt: true,
    } satisfies Prisma.StoreCategorySelect;
  }
}
