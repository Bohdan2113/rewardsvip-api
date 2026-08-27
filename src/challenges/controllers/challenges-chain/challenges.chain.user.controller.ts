import { UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { ChainIdParams } from 'src/challenges/dto/request/param/chain-id.param';
import { CreatorIdParams } from 'src/challenges/dto/request/param/creator-id.param';
import { ChainUserResponse } from 'src/challenges/dto/response/chain/chain.user.response';
import { ChainUserService } from 'src/challenges/services/challenges-chain/challenges.chain.user.service';

@ApiTags('Challenges [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/chain/challenges')
export class ChainUserController {
  constructor(private readonly chainUserService: ChainUserService) {}

  @ApiOperation({ summary: 'Get All Global Chains' })
  @TransformResponse(PaginatedResponse(ChainUserResponse))
  @Get('/global/all')
  public async getAllGlobalChains(
    @User() user: Express.User,
    @Query() query: PaginatedQuery,
  ): Promise<PaginatedResponseShape<ChainUserResponse>> {
    return await this.chainUserService.getAllGlobalChains(user.id, query);
  }

  @ApiOperation({ summary: 'Get All Chains' })
  @TransformResponse(PaginatedResponse(ChainUserResponse))
  @Get('/all/:creatorId')
  public async getAllChains(
    @User() user: Express.User,
    @Param() param: CreatorIdParams,
    @Query() query: PaginatedQuery,
  ): Promise<PaginatedResponseShape<ChainUserResponse>> {
    return await this.chainUserService.getAllChains(param.creatorId, user.id, query);
  }

  @ApiOperation({ summary: 'Get One chain' })
  @TransformResponse(ChainUserResponse)
  @Get('/one/:chainId')
  public async getOneChain(@User() user: Express.User, @Param() param: ChainIdParams): Promise<ChainUserResponse> {
    return await this.chainUserService.getOneChain(param.chainId, user);
  }
}
