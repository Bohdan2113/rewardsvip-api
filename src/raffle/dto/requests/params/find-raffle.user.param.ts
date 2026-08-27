import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class FindRaffleParam {
  @ApiProperty({
    description: 'Store search slug',
    example: 'store-streamer',
  })
  @Length(1, 200)
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly storeSlug!: string;

  @ApiProperty({
    description: 'Raffle slug',
    example: 'summer-giveaway-2025-DInX',
  })
  @Length(1, 200)
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly raffleSlug!: string;
}
