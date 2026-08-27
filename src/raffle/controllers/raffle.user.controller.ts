import { UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { JoinRaffleBody } from '../dto/requests/body/join-raffle-user.body';
import { FindRaffleParam } from '../dto/requests/params/find-raffle.user.param';
import { FindStoreRaffleParam } from '../dto/requests/params/find-stores-raffle.user.param';
import { FindStoreRaffleUserQuery } from '../dto/requests/query/find-raffle.user.query';
import { StoreRaffleAllUserResponse } from '../dto/responses/users/find-raffle-all.user.response';
import { StoreRaffleUserResponse } from '../dto/responses/users/find-raffle.user.response';
import { RaffleUserService } from '../services/raffle.user.service';

@ApiTags('Raffle [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/raffle')
export class RaffleUserController {
  constructor(private raffleUserService: RaffleUserService) {}

  @ApiOperation({ summary: 'Find all raffles in the store with user stats' })
  @TransformResponse(PaginatedResponse(StoreRaffleAllUserResponse))
  @Get('/all/:storeSlug')
  public async findAllAuthRaffle(
    @User() user: Express.User,
    @Param() params: FindStoreRaffleParam,
    @Query() query: FindStoreRaffleUserQuery,
  ): Promise<PaginatedResponseShape<StoreRaffleAllUserResponse>> {
    return this.raffleUserService.findAllRaffles(params.storeSlug, query, user.id);
  }

  @ApiOperation({ summary: 'Find one raffle in the store' })
  @TransformResponse(StoreRaffleUserResponse)
  @Get('/one/:storeSlug/:raffleSlug')
  public async findOneRaffle(@Param() params: FindRaffleParam): Promise<StoreRaffleUserResponse> {
    return this.raffleUserService.findOneRaffle(params);
  }

  @ApiOperation({ summary: 'Join one raffle, buy tickets in raffle' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @Post('/join/:storeSlug/:raffleSlug')
  public async joinRaffle(@User() user: Express.User, @Param() params: FindRaffleParam, @Body() body: JoinRaffleBody) {
    return await this.raffleUserService.joinRaffle(user, params, body);
  }
}
