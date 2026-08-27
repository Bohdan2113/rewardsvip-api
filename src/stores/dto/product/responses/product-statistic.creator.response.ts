import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

export class ProductStatisticCreatorResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: true })
  @Expose()
  @Type(() => Number)
  public readonly storeUsages!: number;

  @ApiProperty({ type: 'integer', required: true, nullable: true })
  @Expose()
  @Type(() => Number)
  public readonly raffleUsages!: number;

  @ApiProperty({ type: 'integer', required: true, nullable: true })
  @Expose()
  @Type(() => Number)
  public readonly lootboxUsages!: number;
}
