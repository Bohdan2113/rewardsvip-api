import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { UserCommonParams } from '../../users/dto/requests/params/user.common.params';
import { FindRaffleTicketsUserQuery } from '../dto/requests/query/find-raffle-tickets.user.query';
import { RaffleTicketUserResponse } from '../dto/responses/users/find-tickets-raffle-user.response';
import { RaffleAdminTicketsService } from '../services/raffle.admin-tickets.service';

@ApiTags('Raffle Tickets [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.RAFFLES_MANAGEMENT])
@Controller('/admin/raffle-tickets')
export class RaffleTicketsAdminController {
  constructor(private readonly raffleAdminTicketsService: RaffleAdminTicketsService) {}

  @ApiOperation({ summary: 'Find all raffles tickets by user' })
  @TransformResponse(PaginatedResponse(RaffleTicketUserResponse))
  @Get('/all/:userId')
  public async findAllTickets(
    @Query() query: FindRaffleTicketsUserQuery,
    @Param() param: UserCommonParams,
  ): Promise<PaginatedResponseShape<RaffleTicketUserResponse>> {
    return this.raffleAdminTicketsService.findAllTickets(param.userId, query);
  }
}
