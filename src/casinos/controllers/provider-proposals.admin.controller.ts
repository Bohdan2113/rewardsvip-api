import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CasinoProviderProposeParams } from '../dto/requests/params/casino-provider-propose.params';
import { FindCasinoProviderProposesAdminQuery } from '../dto/requests/query/find-casino-provider-proposes.admin.query';
import { CasinoProviderProposeResponse } from '../dto/responses/casino-provider-propose.response';
import { CasinoProvidersAdminService } from '../services/custom/casino.admin.service';
import { UpdateProposeCasinoCreatorBody } from '../dto/requests/body/propose/update-propose-casino.creator.body';

@ApiTags('Casinos Provider Proposals [AS ADMIN]')
@Controller('/admin/casinos/providers/proposes')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CASINOS_MANAGEMENT])
export class CasinosProviderProposalsAdminController {
  constructor(private readonly casinoProvidersAdminService: CasinoProvidersAdminService) {}

  @ApiOperation({ summary: 'Get all casino provider proposals' })
  @TransformResponse(PaginatedResponse(CasinoProviderProposeResponse))
  @Get()
  public async getCasinoProviderProposes(
    @Query() query: FindCasinoProviderProposesAdminQuery,
  ): Promise<PaginatedResponseShape<CasinoProviderProposeResponse>> {
    return await this.casinoProvidersAdminService.getCasinoProviderProposes(query);
  }

  @ApiOperation({ summary: 'Get one casino provider proposal' })
  @TransformResponse(CasinoProviderProposeResponse)
  @Get('/:proposeId')
  public async getOneCasinoProviderPropose(
    @Param() params: CasinoProviderProposeParams,
  ): Promise<CasinoProviderProposeResponse> {
    return await this.casinoProvidersAdminService.getOneCasinoProviderPropose(params.proposeId);
  }

  @ApiOperation({ summary: 'Update casino provider proposal' })
  @TransformResponse(CasinoProviderProposeResponse)
  @Patch('/:proposeId/update')
  public async updateCasinoProviderPropose(
    @Param() params: CasinoProviderProposeParams,
    @Body() body: UpdateProposeCasinoCreatorBody,
  ): Promise<CasinoProviderProposeResponse> {
    return await this.casinoProvidersAdminService.updateCasinoProviderPropose(params.proposeId, body);
  }
}
