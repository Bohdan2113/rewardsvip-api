import { ProductStatus } from '@app/common/prisma/.generated/client';
import { ProductType, ProductUsage, StoreRarity } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsDate, IsEnum, IsNumber, IsOptional, IsString, IsUUID, Length, MaxLength, Min } from 'class-validator';
import { arrayTransformer } from '../../../../../../libs/common/src/shared/transformers/array.transformer';
import { nullTransformer } from '../../../../../../libs/common/src/shared/transformers/null.transformer';

export class CreateProductBody {
  @ApiProperty({ type: 'string', format: 'date-time', required: false, nullable: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly createdAt?: Date;

  @ApiProperty({
    description: 'Human-readable name of the product',
    example: 'Blue Widget 3000',
  })
  @Length(1, 100)
  @IsString()
  @Type(() => String)
  public readonly productName!: string;

  @ApiProperty({
    description: 'Detailed description of the product',
    required: false,
    example: 'Our top-of-the-line widget, now in brilliant blue.',
  })
  @MaxLength(1000)
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly description?: string;

  @ApiProperty({
    required: false,
    nullable: true,
    description: 'Category Id',
    example: 25,
  })
  @IsUUID('all')
  @IsString()
  @Transform(nullTransformer(Number))
  public readonly categoryId?: string | null;

  @ApiProperty({
    description: 'Unit price as a decimal string (up to 2 decimal places)',
    type: 'number',
    example: '49.99',
  })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  public readonly price!: number;

  @ApiProperty({
    description: 'Operational status of the product',
    enum: ProductStatus,
    example: ProductStatus.ACTIVE,
    required: false,
    default: ProductStatus.ACTIVE,
  })
  @IsEnum(ProductStatus)
  @IsOptional()
  @Type(() => String)
  public readonly status?: ProductStatus;

  @ApiProperty({
    description: 'Operational type of the product',
    enum: ProductType,
    example: ProductType.DIGITAL,
    required: false,
    default: ProductType.DIGITAL,
  })
  @IsEnum(ProductType)
  @IsOptional()
  @Type(() => String)
  public readonly type?: ProductType;

  @ApiProperty({
    description: 'Operational rarity of the product',
    enum: StoreRarity,
    example: StoreRarity.COMMON,
    required: false,
  })
  @IsEnum(StoreRarity)
  @IsOptional()
  @Type(() => String)
  public readonly rarity?: StoreRarity;

  @ApiProperty({ enum: ProductUsage, isArray: true, required: false, nullable: false })
  @IsEnum(ProductUsage, { each: true })
  @IsOptional()
  @Transform(arrayTransformer)
  public readonly usages?: ProductUsage[];

  @ApiProperty({ type: 'string', format: 'binary', required: false, nullable: true })
  @IsOptional()
  public productImage?: Express.Multer.File | null;
}
