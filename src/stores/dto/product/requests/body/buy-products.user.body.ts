import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

export class BuyProductsUserBody {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly productSlug!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly storeSlug!: string;
}
