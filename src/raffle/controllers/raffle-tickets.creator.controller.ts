import { UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { UserCommonParams } from '../../users/dto/requests/params/user.common.params';
import { FindRaffleTicketsUserQuery } from '../dto/requests/query/find-raffle-tickets.user.query';
import { RaffleTicketUserResponse } from '../dto/responses/users/find-tickets-raffle-user.response';
import { RaffleCreatorTicketsService } from '../services/raffle.creator-tickets.service';

@ApiTags('Raffle Tickets [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@Controller('/creator/raffle-tickets')
export class RaffleTicketsCreatorController {
  constructor(private readonly raffleCreatorTicketsService: RaffleCreatorTicketsService) {}

  @ApiOperation({ summary: 'Find all raffles tickets by user' })
  @TransformResponse(PaginatedResponse(RaffleTicketUserResponse))
  @Get('/all/:userId')
  public async findAllTickets(
    @Query() query: FindRaffleTicketsUserQuery,
    @User() user: Express.User,
    @Param() param: UserCommonParams,
  ): Promise<PaginatedResponseShape<RaffleTicketUserResponse>> {
    return this.raffleCreatorTicketsService.findAllTickets(param.userId, user.id, query);
  }
}
