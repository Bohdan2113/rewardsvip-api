import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { FindRaffleParam } from '../dto/requests/params/find-raffle.user.param';
import { FindStoreRaffleParam } from '../dto/requests/params/find-stores-raffle.user.param';
import { FindStoreRaffleUserQuery } from '../dto/requests/query/find-raffle.user.query';
import { StoreRaffleAllPublicResponse } from '../dto/responses/users/find-raffle-all.public.response';
import { StoreRaffleAllUserResponse } from '../dto/responses/users/find-raffle-all.user.response';
import { StoreRaffleUserResponse } from '../dto/responses/users/find-raffle.user.response';
import { RafflePublicService } from '../services/raffle.public.service';

@SkipAuth()
@ApiTags('Raffle [AS PUBLIC]')
@Controller('/public/raffle')
export class RafflePublicController {
  constructor(private rafflePublicService: RafflePublicService) {}

  @ApiOperation({ summary: 'Find all raffles in the store' })
  @TransformResponse(PaginatedResponse(StoreRaffleAllUserResponse))
  @Get('/all/:storeSlug')
  public async findAllRaffle(
    @Param() params: FindStoreRaffleParam,
    @Query() query: FindStoreRaffleUserQuery,
  ): Promise<PaginatedResponseShape<StoreRaffleAllPublicResponse>> {
    return this.rafflePublicService.findAllRaffles(params.storeSlug, query);
  }

  @ApiOperation({ summary: 'Find one raffle in the store' })
  @TransformResponse(StoreRaffleUserResponse)
  @Get('/one/:storeSlug/:raffleSlug')
  public async findOneRaffle(@Param() params: FindRaffleParam): Promise<StoreRaffleUserResponse> {
    return this.rafflePublicService.findOneRaffle(params);
  }
}
