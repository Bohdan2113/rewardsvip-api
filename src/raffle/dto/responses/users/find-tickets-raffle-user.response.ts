import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { RaffleUserShortResponse } from '../find-raffle-short.response';

export class RaffleTicketUserResponse {
  @ApiProperty({
    example: 12345,
    description: 'Unique number assigned to the ticket within the raffle',
  })
  @Expose()
  public readonly ticketNumber!: number;

  @ApiProperty({
    example: false,
    description: 'Indicates if this ticket is a winning ticket',
  })
  @Expose()
  public readonly isWinner!: boolean;

  @ApiProperty({ type: 'string', format: 'date-time' })
  @Expose()
  public readonly createdAt!: Date;

  @ApiProperty({
    description: 'The raffle short info',
    type: () => RaffleUserShortResponse,
  })
  @Type(() => RaffleUserShortResponse)
  @Expose()
  public readonly raffle?: RaffleUserShortResponse;

  static prismaSelect() {
    return {
      id: true,
      ticketNumber: true,
      isWinner: true,
      createdAt: true,
      raffle: {
        select: RaffleUserShortResponse.prismaSelect(),
      },
    } satisfies Prisma.RaffleTicketSelect;
  }
}
