import { Body, Controller, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { StaffPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { CasinoProviderEnum } from 'prisma/seed/lists/casinos-providers.list';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { ConnectLuxdropCreatorBody } from '../dto/requests/body/luxdrop/connect-luxdrop.creator.body';
import { ConnectShuffleCreatorBody } from '../dto/requests/body/shuffle/connect-shuffle.creator.body';
import { ToggleCasinoConnectionCreatorBody } from '../dto/requests/body/toggle/toggle-casino-connection.creator.body';
import { ToggleCasinoConnectionCreatorParams } from '../dto/requests/params/toggle-casino-connection.creator.params';
import { CasinoConnectionCreatorResponse } from '../dto/responses/casino-connection.creator.response';
import { CasinosConnectionsCreatorService } from '../services/common/connections.creator.service';

@ApiTags('Casinos Connections [AS CREATOR]')
@Controller('/creator/casinos/connections')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.CONNECTIONS_MANAGEMENT])
export class CasinosConnectionsCreatorController {
  constructor(private readonly connectionsCreatorService: CasinosConnectionsCreatorService) {}

  @ApiOperation({
    summary: 'Connect Luxdrop account',
    externalDocs: { description: 'Provided token from support', url: 'https://luxdrop.com' },
  })
  @TransformResponse(CasinoConnectionCreatorResponse)
  @Post('/luxdrop/connect')
  public async connectLuxdrop(
    @User() user: Express.User,
    @Body() body: ConnectLuxdropCreatorBody,
  ): Promise<CasinoConnectionCreatorResponse> {
    const provider = await this.connectionsCreatorService.getProviderViaEnum(CasinoProviderEnum.LUXDROP);
    return await this.connectionsCreatorService.connect(user.id, provider.id, body);
  }

  @ApiOperation({
    summary: 'Connect Shuffle account',
    externalDocs: { description: 'Provided token from support', url: 'https://shuffle.com' },
  })
  @TransformResponse(CasinoConnectionCreatorResponse)
  @Post('/shuffle/connect')
  public async connectShuffle(
    @User() user: Express.User,
    @Body() body: ConnectShuffleCreatorBody,
  ): Promise<CasinoConnectionCreatorResponse> {
    const provider = await this.connectionsCreatorService.getProviderViaEnum(CasinoProviderEnum.SHUFFLE);
    return await this.connectionsCreatorService.connect(user.id, provider.id, body);
  }

  @ApiOperation({ summary: 'Enable or disable a casino for this creator' })
  @TransformResponse(CasinoConnectionCreatorResponse)
  @Patch('/:providerId/toggle')
  public async toggleCasinoConnection(
    @User() user: Express.User,
    @Param() param: ToggleCasinoConnectionCreatorParams,
    @Body() body: ToggleCasinoConnectionCreatorBody,
  ): Promise<CasinoConnectionCreatorResponse> {
    return await this.connectionsCreatorService.toggleCasinoConnection(user.id, param.providerId, body);
  }
}
