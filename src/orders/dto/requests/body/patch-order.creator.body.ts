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
  Length,
} from 'class-validator';
import { OrderDeliveryMethod, OrderStatus } from '../../../../../libs/common/src/prisma/.generated/enums';

export class PatchOrderCreatorBody {
  @ApiProperty({
    enum: OrderStatus,
    required: false,
    nullable: false,
  })
  @IsEnum(OrderStatus)
  @IsOptional()
  @Type(() => String)
  public readonly status?: OrderStatus;

  @ApiProperty({
    enum: OrderDeliveryMethod,
    required: false,
    nullable: true,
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
  })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly deliveryTimeTo?: Date | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly deliveryTrackingNumber?: string | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly recipientName?: string;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: false,
  })
  @IsEmail()
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly recipientEmail?: string;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: false,
  })
  @IsPhoneNumber()
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly recipientPhone?: string;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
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

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly creatorPrivateComment?: string | null;

  @ApiProperty({
    type: 'string',
    required: false,
    nullable: true,
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly creatorPublicComment?: string | null;
}
