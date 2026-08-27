import { OrderDeliveryMethod, OrderIncome, OrderStatus, Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { PrismaService } from '../../../../libs/common/src';
import { InventoryItemUserResponse } from '../../../inventories/dto/responses/inventory-item.user.response';
import { StoreProductPublicResponse } from '../../../stores/dto/product/responses/find-products.user.response';

export class OrderUserResponse {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly id!: string;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly createdAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly updatedAt!: Date;

  @ApiProperty({ enum: OrderStatus, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly status!: OrderStatus;

  @ApiProperty({ enum: OrderStatus, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly income!: OrderIncome;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly quantity!: number;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly productId!: string;

  @ApiProperty({ type: () => StoreProductPublicResponse, required: true, nullable: false })
  @Expose()
  @Type(() => StoreProductPublicResponse)
  public readonly product!: StoreProductPublicResponse;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly inventoryItemId!: string;

  @ApiProperty({ type: () => InventoryItemUserResponse, required: true, nullable: false })
  @Expose()
  @Type(() => InventoryItemUserResponse)
  public readonly inventoryItem!: InventoryItemUserResponse;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly supportTicketId!: string;

  @ApiProperty({ enum: OrderDeliveryMethod, required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly deliveryMethod!: OrderDeliveryMethod | null;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly deliveryTimeFrom!: Date | null;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @Expose()
  @Type(() => Date)
  public readonly deliveryTimeTo!: Date | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly deliveryTrackingNumber!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly recipientName!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly recipientEmail!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly recipientPhone!: string;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly recipientCountryCode!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly recipientCity!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly recipientPostalCode!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly recipientAddressLineOne!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly recipientAddressLineTwo!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly recipientPublicComment!: string | null;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @Expose()
  @Type(() => String)
  public readonly creatorPublicComment!: string | null;

  static prismaSelect() {
    return {
      id: true,
      createdAt: true,
      updatedAt: true,
      status: true,
      income: true,
      quantity: true,

      deliveryMethod: true,
      deliveryTimeFrom: true,
      deliveryTimeTo: true,
      deliveryTrackingNumber: true,

      recipientName: true,
      recipientEmail: true,
      recipientPhone: true,
      recipientCountryCode: true,
      recipientCity: true,
      recipientPostalCode: true,
      recipientAddressLineOne: true,
      recipientAddressLineTwo: true,
      recipientPublicComment: true,
      creatorPublicComment: true,

      productId: true,
      product: { select: StoreProductPublicResponse.prismaSelect() },
      inventoryItemId: true,
      inventoryItem: { select: InventoryItemUserResponse.prismaSelect() },

      supportTicketId: true,
    } satisfies Prisma.Args<PrismaService['$']['productOrder'], 'findUnique'>['select'];
  }
}
