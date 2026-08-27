import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class RaffleLimitStats {
  @ApiProperty({
    description: 'Current total number of raffle entries',
    example: 500,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  public readonly entries!: number;

  @ApiProperty({
    description: 'Number of raffle entries the user is attempting to purchase',
    example: 500,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  @Type(() => Number)
  public readonly entriesLock!: number;

  @ApiProperty({
    description: 'Current number of raffle entries already purchased by the user',
    example: 5,
    minimum: 0,
  })
  @IsInt()
  @Min(0)
  @Type(() => Number)
  public readonly userEntries!: number;
}
