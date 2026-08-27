import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsPostalCode,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { OrderDeliveryMethod } from '../../../../../libs/common/src/prisma/.generated/enums';

export class CreateOrderUserBody {
  @ApiProperty({
    type: 'string',
    format: 'uuid',
    required: true,
    nullable: false,
  })
  @IsUUID('all')
  @Type(() => String)
  public readonly inventoryItemId!: string;

  @ApiProperty({
    enum: OrderDeliveryMethod,
    required: false,
    nullable: true,
    description: 'Not required for digital product',
  })
  @IsEnum(OrderDeliveryMethod)
  @IsOptional()
  @Type(() => String)
  public readonly deliveryMethod?: OrderDeliveryMethod | null;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    required: false,
    nullable: true,
    description: 'Not required for digital product',
  })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly deliveryTimeFrom?: Date | null;

  @ApiProperty({
    type: 'string',
    format: 'date-time',
    required: false,
    nullable: true,
    description: 'Not required for digital product',
  })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly deliveryTimeTo?: Date | null;

  @ApiProperty({
    type: 'string',
    required: true,
    nullable: false,
  })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly recipientName!: string;

  @ApiProperty({
    type: 'string',
    required: true,
    nullable: false,
  })
  @IsEmail()
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly recipientEmail!: string;

  @ApiProperty({
    type: 'string',
    required: true,
    nullable: false,
  })
  @IsPhoneNumber()
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly recipientPhone!: string;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: false,
    description: 'Not required for digital product',
  })
  @Length(2, 2)
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly recipientCountryCode?: string | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
    description: 'Not required for digital product',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly recipientCity?: string | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
    description: 'Not required for digital product',
  })
  @IsPostalCode('any')
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly recipientPostalCode?: string | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
    description: 'Not required for digital product',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly recipientAddressLineOne?: string | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
    description: 'Not required for digital product',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly recipientAddressLineTwo?: string | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly recipientPublicComment?: string | null;
}
