import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class JoinRaffleBody {
  @ApiProperty({ description: 'Number of tickets the user wants to purchase' })
  @IsInt()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  public readonly ticketsNumber!: number;
}
