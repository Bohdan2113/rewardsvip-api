import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class RaffleUserAggregate {
  @ApiProperty({
    example: 12345,
    description: 'User raffle total entries',
  })
  @Expose()
  totalEntries!: number;

  @ApiProperty({
    example: 12345,
    description: 'User active raffle',
  })
  @Expose()
  activeEntries!: number;

  @ApiProperty({
    example: 12345,
    description: 'User raffle total wining tickets',
  })
  @Expose()
  winningTickets!: number;
}
