import { OfferPosition, OfferStatus } from '@app/common/prisma/.generated/enums';
import { AtLeastOneDefined } from '@app/common/shared/decorators/validation/least-one-defined.decorator';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, IsString, IsUrl, Length } from 'class-validator';

@AtLeastOneDefined<CreateOfferBody>({
  fields: ['promoCode', 'promoLink'],
})
export class CreateOfferBody {
  // @ApiProperty({
  //   description: 'Offer platform Id',
  //   example: 1,
  // })
  // @IsNumber()
  // @Type(() => String)
  // public readonly platformId!: string;

  @ApiProperty({
    description: 'Type of offer',
    example: 'Welcome Bonus',
  })
  @Length(1, 100)
  @IsString()
  @Type(() => String)
  public readonly offerType!: string;

  @ApiProperty({
    description: 'Title of offer',
    example: '200% up to $1000',
  })
  @Length(1, 100)
  @IsString()
  @Type(() => String)
  public readonly title!: string;

  @ApiProperty({
    description: 'Description of offer',
    example: '+100 Free Spins on Gates of Olympus',
  })
  @IsString()
  @Type(() => String)
  public readonly description!: string;

  @ApiProperty({
    description: 'Description of offer',
    example: ['24/7 support', 'Crypto friendly', 'Fast Withdrawals'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @Transform(arrayTransformer)
  public readonly features!: string[];

  @ApiProperty({
    description: 'How to claim offer',
    example: ['Step 1', 'Step 2', 'Step 3'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  @Transform(arrayTransformer)
  public readonly howToClaim!: string[];

  @ApiProperty({
    description: 'Promo Code. promoCode or promoLink (or both)',
    example: 'Rewards20',
  })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly promoCode?: string;

  @ApiProperty({
    description: 'Promo Link. promoCode or promoLink (or both)',
    example: 'https://stake.com/bonus/reward20',
  })
  @IsUrl()
  @IsOptional()
  @Type(() => String)
  public readonly promoLink?: string;

  @ApiProperty({
    description: 'Status of offer',
    enum: OfferStatus,
    example: OfferStatus.ACTIVE,
    required: false,
    default: OfferStatus.ACTIVE,
  })
  @IsEnum(OfferStatus)
  @IsOptional()
  @Type(() => String)
  public readonly status?: OfferStatus;

  @ApiProperty({
    description: 'Offer position',
    enum: OfferPosition,
    example: OfferPosition.TOP,
    required: false,
    default: OfferPosition.MAIN,
  })
  @IsEnum(OfferPosition)
  @IsOptional()
  @Type(() => String)
  public readonly position?: OfferPosition;
}
