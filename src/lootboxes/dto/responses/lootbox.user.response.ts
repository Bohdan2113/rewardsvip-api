import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src/prisma';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { LootboxMark } from '../../../../libs/common/src/prisma/.generated/enums';
import { LootboxFavoritePublicResponse } from './lootbox-favorite.public.response';

@Exclude()
export class LootboxUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @Expose()
  public readonly isDeleted!: boolean;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ type: 'string' })
  @Expose()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ type: 'string' })
  @Expose()
  @Type(() => String)
  public readonly slug!: string;

  @ApiProperty({ enum: LootboxMark })
  @Expose()
  @Type(() => String)
  public readonly mark!: LootboxMark;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly imageUrl!: string | null;

  @ApiProperty({ type: () => LootboxFavoritePublicResponse, isArray: true })
  @Expose()
  @Type(() => LootboxFavoritePublicResponse)
  public readonly favorites!: LootboxFavoritePublicResponse[];

  static prismaSelect(userId: string) {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      isDeleted: true,
      name: true,
      slug: true,
      mark: true,
      imageUrl: true,
      favorites: { select: LootboxFavoritePublicResponse.prismaSelect(), where: { userId, isFavorite: true } },
    } satisfies Prisma.Args<PrismaService['$']['lootbox'], 'findUnique'>['select'];
  }
}
