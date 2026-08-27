import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { FindCasinoProviderPublicQuery } from '../dto/requests/query/find-casino-provider.public.query';
import { CasinoProviderCommonResponse } from '../dto/responses/casino-provider.common.response';
import { CasinoProviderProposeResponse } from '../dto/responses/casino-provider-propose.response';
import { CasinoProviderPublicResponse } from '../dto/responses/casino-provider.public.response';
import { CasinoProviderCreatorService } from '../services/custom/casino.creator.service';
import { CreateProposeCasinoCreatorBody } from '../dto/requests/body/propose/create-propose-casino.creator.body';

@ApiTags('Casinos Providers [AS CREATOR]')
@Controller('/creator/casinos')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
export class CasinosProvidersCreatorController {
  constructor(private readonly casinoProviderCreatorService: CasinoProviderCreatorService) {}

  @ApiOperation({ summary: 'Propose a new casino provider for admin review' })
  @TransformResponse(CasinoProviderProposeResponse)
  @Post('/providers/propose')
  public async proposeCasinoProvider(
    @User() user: Express.User,
    @Body() body: CreateProposeCasinoCreatorBody,
  ): Promise<CasinoProviderProposeResponse> {
    return await this.casinoProviderCreatorService.proposeCasinoProvider(user.id, body);
  }

  @ApiOperation({ summary: 'Find all casino providers' })
  @TransformResponse(PaginatedResponse(CasinoProviderPublicResponse))
  @Get('/providers/all')
  public async findAllCasinoProviders(
    @Query() query: FindCasinoProviderPublicQuery,
  ): Promise<PaginatedResponseShape<CasinoProviderPublicResponse>> {
    return this.casinoProviderCreatorService.getAllCasinoProviders(query);
  }

  @ApiOperation({ summary: 'Get creator connected providers' })
  @TransformResponse(CasinoProviderCommonResponse)
  @Get('/all/connected-providers')
  public async getConnectedProviders(@User() user: Express.User): Promise<CasinoProviderCommonResponse[]> {
    return await this.casinoProviderCreatorService.getCreatorCasinoProviders(user);
  }
}
