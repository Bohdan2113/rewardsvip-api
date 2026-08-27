import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { UserMinimalResponse } from '../../../auth/dto/responses/user.minimal.response';
import { InventoryItemUserResponse } from './inventory-item.user.response';

@Exclude()
export class InventoryItemCreatorResponse extends InventoryItemUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid' })
  @Expose()
  @Type(() => String)
  public readonly userId!: string;

  @ApiProperty({ type: () => UserMinimalResponse })
  @Expose()
  @Type(() => UserMinimalResponse)
  public readonly user!: UserMinimalResponse;

  public static prismaSelect() {
    return {
      ...InventoryItemUserResponse.prismaSelect(),

      userId: true,
      user: { select: UserMinimalResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['inventoryItem'], 'findUnique'>['select'];
  }
}
