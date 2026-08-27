import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';

@Exclude()
export class LootboxFavoritePublicResponse {
  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'boolean' })
  @Expose()
  @Type(() => Boolean)
  public readonly isFavorite!: boolean;

  static prismaSelect() {
    return {
      createdAt: true,
      updatedAt: true,
      isFavorite: true,
    } satisfies Prisma.Args<PrismaService['$']['lootboxFavorite'], 'findUnique'>['select'];
  }
}
