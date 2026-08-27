import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '@app/common/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreateChainArrayBody, CreateChainBody } from 'src/challenges/dto/request/body/chain/create.chain.body';
import { UpdateStatusChainBody } from 'src/challenges/dto/request/body/chain/update-status.chain';
import { ChainIdChallengeIdParams, ChainIdParams } from 'src/challenges/dto/request/param/chain-id.param';
import { ChallengesChainPaginateQuery } from 'src/challenges/dto/request/query/challenges-chain.query';
import { ChainResponse } from 'src/challenges/dto/response/chain/chain.response';
import { ChainCreatorService } from 'src/challenges/services/challenges-chain/challenges.chain.creator.service';

@ApiTags('Challenge chain [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.CHALLENGES_MANAGEMENT])
@Controller('/creator/chain/challenges')
export class ChainCreatorController {
  constructor(private readonly chainCreatorService: ChainCreatorService) {}

  @ApiOperation({ summary: 'Create chain' })
  @TransformResponse(ChainResponse)
  @Post('/')
  public async createChain(@User() user: Express.User, @Body() payload: CreateChainArrayBody): Promise<ChainResponse> {
    return await this.chainCreatorService.createChain(user, payload);
  }

  @ApiOperation({ summary: 'Add challenge to existing chain' })
  @TransformResponse(ChainResponse)
  @Post('/:chainId/add')
  public async addChallengeToChain(
    @User() user: Express.User,
    @Param() param: ChainIdParams,
    @Body() payload: CreateChainBody,
  ): Promise<ChainResponse> {
    return await this.chainCreatorService.addChallenge(user, param.chainId, payload);
  }

  @ApiOperation({ summary: 'Reorder Challenges in Chain' })
  @TransformResponse(ChainResponse)
  @Post('/:chainId/order')
  public async chainChallengeOrder(
    @User() user: Express.User,
    @Param() param: ChainIdParams,
    @Body() payload: CreateChainArrayBody,
  ): Promise<ChainResponse> {
    return await this.chainCreatorService.chainChallengeOrder(user, param.chainId, payload);
  }

  @ApiOperation({ summary: 'Get All chains' })
  @TransformResponse(PaginatedResponse(ChainResponse))
  @Get('/all')
  public async getCains(
    @User() user: Express.User,
    @Query() query: ChallengesChainPaginateQuery,
  ): Promise<PaginatedResponseShape<ChainResponse>> {
    return await this.chainCreatorService.getAllChains(user, query);
  }

  @ApiOperation({ summary: 'Get One chain' })
  @TransformResponse(ChainResponse)
  @Get('/one/:chainId')
  public async getOneChain(@User() user: Express.User, @Param() param: ChainIdParams): Promise<ChainResponse> {
    return await this.chainCreatorService.getOneChain(param.chainId, user);
  }

  @ApiOperation({ summary: 'Update Chain Status' })
  @TransformResponse(ChainResponse)
  @Post('/:chainId/status')
  public async updateChainStatus(
    @User() user: Express.User,
    @Param() param: ChainIdParams,
    @Body() payload: UpdateStatusChainBody,
  ): Promise<ChainResponse> {
    return await this.chainCreatorService.updateChainStatus(param.chainId, user, payload);
  }

  @ApiOperation({ summary: 'Delete challenge from existing chain' })
  @TransformResponse(ChainResponse)
  @Delete('/:chainId/delete/:challengeId')
  public async deleteChainChallenge(
    @User() user: Express.User,
    @Param() param: ChainIdChallengeIdParams,
  ): Promise<ChainResponse> {
    return await this.chainCreatorService.deleteChallenge(user, param.chainId, param.challengeId);
  }

  @ApiOperation({ summary: 'Delete chain' })
  @TransformResponse(ChainResponse)
  @Delete('/:chainId')
  public async deleteChain(@User() user: Express.User, @Param() param: ChainIdParams): Promise<ChainResponse> {
    return await this.chainCreatorService.deleteChain(param.chainId, user);
  }
}
