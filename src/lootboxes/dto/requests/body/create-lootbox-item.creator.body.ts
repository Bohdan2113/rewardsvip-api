import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDecimal, IsNotEmpty, IsUUID } from 'class-validator';

export class CreateLootboxItemBody {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false, example: 1 })
  @IsUUID('all')
  @IsNotEmpty()
  @Type(() => String)
  public readonly storeProductId!: string;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false, example: 0.1234 })
  @IsDecimal({ decimal_digits: '5,4' })
  @Type(() => String)
  public readonly odds!: Prisma.Decimal;
}
