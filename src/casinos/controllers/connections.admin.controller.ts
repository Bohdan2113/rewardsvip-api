import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { Body, Controller, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { CasinoProviderEnum } from 'prisma/seed/lists/casinos-providers.list';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { ConnectLuxdropCreatorBody } from '../dto/requests/body/luxdrop/connect-luxdrop.creator.body';
import { ConnectShuffleCreatorBody } from '../dto/requests/body/shuffle/connect-shuffle.creator.body';
import { ToggleCasinoConnectionCreatorBody } from '../dto/requests/body/toggle/toggle-casino-connection.creator.body';
import { CreatorIdAdminParams } from '../dto/requests/params/creator-by-id.admin.params';
import { ToggleCasinoConnectionAdminParams } from '../dto/requests/params/toggle-casino-connection.admin.params';
import { CasinoConnectionCreatorResponse } from '../dto/responses/casino-connection.creator.response';
import { CasinosConnectionsAdminService } from '../services/common/connections.admin.service';

@ApiTags('Casinos Connections [AS ADMIN]')
@Controller('/admin/casinos/connect')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CONNECTIONS_MANAGEMENT])
export class CasinosConnectionAdminController {
  constructor(private readonly connectionsAdminService: CasinosConnectionsAdminService) {}

  @ApiOperation({
    summary: 'Connect Luxdrop account',
    externalDocs: { description: 'Provided token from support', url: 'https://luxdrop.com' },
  })
  @TransformResponse(CasinoConnectionCreatorResponse)
  @Post('/:creatorId/luxdrop/connect')
  public async connectLuxdrop(
    @Param() params: CreatorIdAdminParams,
    @Body() body: ConnectLuxdropCreatorBody,
  ): Promise<CasinoConnectionCreatorResponse> {
    const provider = await this.connectionsAdminService.getProviderViaEnum(CasinoProviderEnum.LUXDROP);
    return await this.connectionsAdminService.connect(params.creatorId, provider.id, body);
  }

  @ApiOperation({
    summary: 'Connect Shuffle account',
    externalDocs: { description: 'Provided token from support', url: 'https://shuffle.com' },
  })
  @TransformResponse(CasinoConnectionCreatorResponse)
  @Post('/:creatorId/shuffle/connect')
  public async connectShuffle(
    @Param() params: CreatorIdAdminParams,
    @Body() body: ConnectShuffleCreatorBody,
  ): Promise<CasinoConnectionCreatorResponse> {
    const provider = await this.connectionsAdminService.getProviderViaEnum(CasinoProviderEnum.SHUFFLE);
    return await this.connectionsAdminService.connect(params.creatorId, provider.id, body);
  }

  @ApiOperation({ summary: 'Enable or disable a casino for a creator' })
  @TransformResponse(CasinoConnectionCreatorResponse)
  @Patch('/:creatorId/:providerId/toggle')
  public async toggleCasinoConnection(
    @Param() params: ToggleCasinoConnectionAdminParams,
    @Body() body: ToggleCasinoConnectionCreatorBody,
  ): Promise<CasinoConnectionCreatorResponse> {
    return await this.connectionsAdminService.toggleCasinoConnection(params.creatorId, params.providerId, body);
  }
}
