import { Prisma } from '@app/common/prisma/.generated/client';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { UserShortResponse } from 'src/auth/dto/responses/user-short.common.response';

export class RaffleWinTicketResponse {
  @ApiProperty({
    example: 12345,
    description: 'Unique number assigned to the ticket within the raffle',
  })
  @Expose()
  public readonly ticketNumber!: number;

  @ApiProperty({
    example: 12,
    description: 'The number of tickets purchased by the user',
  })
  @Expose()
  public readonly userEntries?: number;

  @ApiProperty({
    example: 12,
    description: 'The user ID',
  })
  @Expose()
  public readonly userId!: string;

  @ApiProperty({
    example: false,
    description: 'Indicates if this ticket is a winning ticket',
  })
  @Expose()
  public readonly isWinner!: boolean;

  @ApiProperty({
    description: 'The raffle short info',
    type: () => UserShortResponse,
  })
  @Type(() => UserShortResponse)
  @Expose()
  public readonly user!: UserShortResponse;

  static prismaSelect() {
    return {
      id: true,
      userId: true,
      ticketNumber: true,
      isWinner: true,
      user: {
        select: UserShortResponse.prismaSelect(),
      },
    } satisfies Prisma.RaffleTicketSelect;
  }
}
