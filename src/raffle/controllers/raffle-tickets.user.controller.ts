import { UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { FindRaffleEntriesUserQuery } from '../dto/requests/query/find-raffle-entries.user.query';
import { FindRaffleTicketsUserQuery } from '../dto/requests/query/find-raffle-tickets.user.query';
import { RaffleTicketUserEntriesResponse } from '../dto/responses/users/find-enterance-raffle-user.response';
import { RaffleTicketUserResponse } from '../dto/responses/users/find-tickets-raffle-user.response';
import { RaffleUserAggregate } from '../dto/responses/users/stats-tickets-raffle-user.response';
import { RaffleUserTicketsService } from '../services/raffle.user-tickets.service';

@ApiTags('Raffle Tickets [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/raffle-tickets')
export class RaffleTicketsUserController {
  constructor(private raffleTicketsUserSer: RaffleUserTicketsService) {}

  @ApiOperation({ summary: 'Find all raffles tickets' })
  @TransformResponse(PaginatedResponse(RaffleTicketUserResponse))
  @Get('/all')
  public async findAllTickets(
    @Query() query: FindRaffleTicketsUserQuery,
    @User() user: Express.User,
  ): Promise<PaginatedResponseShape<RaffleTicketUserResponse>> {
    return this.raffleTicketsUserSer.findAllTickets(user.id, query);
  }

  @ApiOperation({ summary: 'Aggregate user raffle stats' })
  @TransformResponse(RaffleUserAggregate)
  @Get('/all-stats')
  public async userRaffleStats(@User() user: Express.User): Promise<RaffleUserAggregate> {
    return this.raffleTicketsUserSer.getUserRaffleAggregate(user.id);
  }

  @ApiOperation({ summary: 'Find all users Entries' })
  @TransformResponse(PaginatedResponse(RaffleTicketUserEntriesResponse))
  @Get('/all-entries')
  public async findRaffleEntry(
    @Query() query: FindRaffleEntriesUserQuery,
  ): Promise<PaginatedResponseShape<RaffleTicketUserEntriesResponse>> {
    return this.raffleTicketsUserSer.findAllEntries(query, false);
  }

  @ApiOperation({ summary: 'Find all users WIN Entries' })
  @TransformResponse(PaginatedResponse(RaffleTicketUserEntriesResponse))
  @Get('/all-win-entries')
  public async findWinRaffleEntry(
    @Query() query: FindRaffleEntriesUserQuery,
  ): Promise<PaginatedResponseShape<RaffleTicketUserEntriesResponse>> {
    return this.raffleTicketsUserSer.findAllEntries(query, true);
  }
}
