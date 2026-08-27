import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { UpdateStatusChainBody } from 'src/challenges/dto/request/body/chain/update-status.chain';
import { ChallengesChainPaginateQuery } from 'src/challenges/dto/request/query/challenges-chain.query';
import { AllowedAdminPermissions } from '../../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../../libs/common/src/shared/decorators/roles.decorator';
import { CreateChainArrayBody, CreateChainBody } from '../../dto/request/body/chain/create.chain.body';
import { ChainIdChallengeIdParams, ChainIdParams } from '../../dto/request/param/chain-id.param';
import { ChainResponse } from '../../dto/response/chain/chain.response';
import { ChainAdminService } from '../../services/challenges-chain/challenges.chain.admin.service';

@ApiTags('Challenge chain [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CHALLENGES_MANAGAMENT])
@Controller('/admin/chain/challenges')
export class ChainAdminController {
  constructor(private readonly chainAdminService: ChainAdminService) {}

  @ApiOperation({ summary: 'Create chain' })
  @TransformResponse(ChainResponse)
  @Post('/')
  public async createChain(@Body() payload: CreateChainArrayBody): Promise<ChainResponse> {
    return await this.chainAdminService.createChain(payload);
  }

  @ApiOperation({ summary: 'Add challenge to existing chain' })
  @TransformResponse(ChainResponse)
  @Post('/:chainId/add')
  public async addChallenge(@Param() param: ChainIdParams, @Body() payload: CreateChainBody): Promise<ChainResponse> {
    return await this.chainAdminService.addChallenge(param.chainId, payload);
  }

  @ApiOperation({ summary: 'Reorder Challenges in Chain' })
  @TransformResponse(ChainResponse)
  @Post('/:chainId/order')
  public async chainChallengeOrder(
    @Param() param: ChainIdParams,
    @Body() payload: CreateChainArrayBody,
  ): Promise<ChainResponse> {
    return await this.chainAdminService.chainChallengeOrder(param.chainId, payload);
  }

  @ApiOperation({ summary: 'Update Chain Status' })
  @TransformResponse(ChainResponse)
  @Post('/:chainId/status')
  public async addChallengeToChain(
    @Param() param: ChainIdParams,
    @Body() payload: UpdateStatusChainBody,
  ): Promise<ChainResponse> {
    return await this.chainAdminService.updateChainStatus(param.chainId, payload);
  }

  @ApiOperation({ summary: 'Get All chains' })
  @TransformResponse(PaginatedResponse(ChainResponse))
  @Get('/all')
  public async getCains(@Query() query: ChallengesChainPaginateQuery): Promise<PaginatedResponseShape<ChainResponse>> {
    return await this.chainAdminService.getAllChains(query);
  }

  @ApiOperation({ summary: 'Get One chain' })
  @TransformResponse(ChainResponse)
  @Get('/one/:chainId')
  public async getOneChain(@Param() param: ChainIdParams): Promise<ChainResponse> {
    return await this.chainAdminService.getOneChain(param.chainId);
  }

  @ApiOperation({ summary: 'Delete challenge from existing chain' })
  @TransformResponse(ChainResponse)
  @Delete('/:chainId/delete/:challengeId')
  public async deleteChainChallenge(@Param() param: ChainIdChallengeIdParams): Promise<ChainResponse> {
    return await this.chainAdminService.deleteChallenge(param.chainId, param.challengeId);
  }

  @ApiOperation({ summary: 'Delete chain' })
  @TransformResponse(ChainResponse)
  @Delete('/:chainId')
  public async deleteChain(@Param() param: ChainIdParams): Promise<ChainResponse> {
    return await this.chainAdminService.deleteChain(param.chainId);
  }
}
