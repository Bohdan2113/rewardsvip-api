import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { CasinoProviderEnum } from 'prisma/seed/lists/casinos-providers.list';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { ConnectBetBoltUserBody } from '../dto/requests/body/betbolt/connect-betbolt.user.body';
import { ConnectChipsUserBody } from '../dto/requests/body/chips/connect-chips.user.body';
import { ConnectCsbattleUserBody } from '../dto/requests/body/csbattle/connect-csbattle.user.body';
import { ConnectCsgoBigUserBody } from '../dto/requests/body/csgobig/connect-csgobig.user.body';
import { ConnectCsgoEmpireUserBody } from '../dto/requests/body/csgoempire/connect-csgoempire.user.body';
import { ConnectCsgoGemUserBody } from '../dto/requests/body/csgogem/connect-csgogem.user.body';
import { ConnectCsgoldUserBody } from '../dto/requests/body/csgold/connect-csgold.user.body';
import { ConnectCsgoWinUserBody } from '../dto/requests/body/csgowin/connect-csgowin.user.body';
import { ConnectCustomUserBody } from '../dto/requests/body/custom/connect-custom.user.body';
import { ConnectDuelgpUserBody } from '../dto/requests/body/duelgp/connect-duelgp.user.body';
import { ConnectGamdomUserBody } from '../dto/requests/body/gamdom/connect-gamdom.user.body';
import { ConnectLootboxUserBody } from '../dto/requests/body/lootbox/connect-lootbox.user.body';
import { ConnectLuxdropUserBody } from '../dto/requests/body/luxdrop/connect-luxdrop.user.body';
import { ConnectPackdrawUserBody } from '../dto/requests/body/packdraw/connect-packdraw.user.body';
import { ConnectPackrushUserBody } from '../dto/requests/body/packrush/connect-packrush.user.body';
import { ConnectRainUserBody } from '../dto/requests/body/rain/connect-rain.user.body';
import { ConnectRazedUserBody } from '../dto/requests/body/razed/connect-razed.user.body';
import { ConnectRoobetUserBody } from '../dto/requests/body/roobet/connect-roobet.user.body';
import { ConnectShuffleUserBody } from '../dto/requests/body/shuffle/connect-shuffle.user.body';
import { ConnectStakeUserBody } from '../dto/requests/body/stake/connect-stake.user.body';
import { ConnectUpgraderUserBody } from '../dto/requests/body/upgrader/connect-upgrader.user.body';
import { SubscriptionReferralUserResponse } from '../dto/responses/subscription-referral.user.response';
import { CasinosConnectionsUserService } from '../services/common/connections.user.service';

@ApiTags('Casinos Connections [AS USER]')
@Controller('/user/casinos/connections')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
export class CasinosConnectionsUserController {
  constructor(private readonly connectionsUserService: CasinosConnectionsUserService) {}

  @ApiOperation({
    deprecated: true,
    summary: 'Connect CSGOEmpire account',
    externalDocs: { description: 'Username on this page', url: 'https://csgoempire.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/csgoempire/connect')
  public async connectCsgoEmpire(
    @User() user: Express.User,
    @Body() body: ConnectCsgoEmpireUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.CSGOEMPIRE);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect Gamdom account',
    externalDocs: { description: 'Username on this page', url: 'https://gamdom.com/profile' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/gamdom/connect')
  public async connectGamdom(
    @User() user: Express.User,
    @Body() body: ConnectGamdomUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.GAMDOM);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect Lootbox account',
    externalDocs: { description: 'Username on this page', url: 'https://lootbox.com/account/profile' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/lootbox/connect')
  public async connectLootbox(
    @User() user: Express.User,
    @Body() body: ConnectLootboxUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.LOOTBOX);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    summary: 'Connect Luxdrop account',
    externalDocs: { description: 'Username on this page', url: 'https://luxdrop.com/profile' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/luxdrop/connect')
  public async connectLuxdrop(
    @User() user: Express.User,
    @Body() body: ConnectLuxdropUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.LUXDROP);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect PackDraw account',
    externalDocs: { description: 'Username on this page', url: 'https://packdraw.com/account' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/packdraw/connect')
  public async connectPackdraw(
    @User() user: Express.User,
    @Body() body: ConnectPackdrawUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.PACKDRAW);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect Stake account',
    externalDocs: { description: 'Username on this page', url: 'https://stake.com/vip-club' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/stake/connect')
  public async connectStake(
    @User() user: Express.User,
    @Body() body: ConnectStakeUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.STAKE);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    summary: 'Connect Shuffle account',
    externalDocs: { description: 'Username on this page', url: 'https://shuffle.com/vip-program' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/shuffle/connect')
  public async connectShuffle(
    @User() user: Express.User,
    @Body() body: ConnectShuffleUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.SHUFFLE);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect Roobet account',
    externalDocs: { description: 'Username on this page', url: 'https://roobet.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/roobet/connect')
  public async connectRoobet(
    @User() user: Express.User,
    @Body() body: ConnectRoobetUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.ROOBET);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect CSGOBIG account',
    externalDocs: { description: 'Username on this page', url: 'https://csgobig.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/csgobig/connect')
  public async connectCsgoBig(
    @User() user: Express.User,
    @Body() body: ConnectCsgoBigUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.CSGOBIG);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect CSGOGEM account',
    externalDocs: { description: 'Username on this page', url: 'https://csgogem.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/csgogem/connect')
  public async connectCsgoGem(
    @User() user: Express.User,
    @Body() body: ConnectCsgoGemUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.CSGOGEM);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect PackRush account',
    externalDocs: { description: 'Username on this page', url: 'https://packrush.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/packrush/connect')
  public async connectPackrush(
    @User() user: Express.User,
    @Body() body: ConnectPackrushUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.PACKRUSH);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect BetBolt account',
    externalDocs: { description: 'Username on this page', url: 'https://betbolt.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/betbolt/connect')
  public async connectBetBolt(
    @User() user: Express.User,
    @Body() body: ConnectBetBoltUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.BETBOLT);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect CSGOLD account',
    externalDocs: { description: 'Username on this page', url: 'https://csgold.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/csgold/connect')
  public async connectCsgold(
    @User() user: Express.User,
    @Body() body: ConnectCsgoldUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.CSGOLD);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect CSBattle account',
    externalDocs: { description: 'Username on this page', url: 'https://csbattle.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/csbattle/connect')
  public async connectCsbattle(
    @User() user: Express.User,
    @Body() body: ConnectCsbattleUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.CSBATTLE);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect DuelGP account',
    externalDocs: { description: 'Username on this page', url: 'https://duelgp.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/duelgp/connect')
  public async connectDuelgp(
    @User() user: Express.User,
    @Body() body: ConnectDuelgpUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.DUELGP);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect Upgrader account',
    externalDocs: { description: 'Username on this page', url: 'https://upgrader.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/upgrader/connect')
  public async connectUpgrader(
    @User() user: Express.User,
    @Body() body: ConnectUpgraderUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.UPGRADER);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect CSGOWin account',
    externalDocs: { description: 'Username on this page', url: 'https://csgowin.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/csgowin/connect')
  public async connectCsgoWin(
    @User() user: Express.User,
    @Body() body: ConnectCsgoWinUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.CSGOWIN);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect Razed account',
    externalDocs: { description: 'Username on this page', url: 'https://razed.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/razed/connect')
  public async connectRazed(
    @User() user: Express.User,
    @Body() body: ConnectRazedUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.RAZED);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect Chips account',
    externalDocs: { description: 'Username on this page', url: 'https://chips.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/chips/connect')
  public async connectChips(
    @User() user: Express.User,
    @Body() body: ConnectChipsUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.CHIPS);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({
    deprecated: true,
    summary: 'Connect Rain account',
    externalDocs: { description: 'Username on this page', url: 'https://rain.com' },
  })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/rain/connect')
  public async connectRain(
    @User() user: Express.User,
    @Body() body: ConnectRainUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    const provider = await this.connectionsUserService.getProviderViaEnum(CasinoProviderEnum.RAINBET);
    return await this.connectionsUserService.connect(user.id, body.creatorId, provider.id, body);
  }

  @ApiOperation({ summary: 'Connect casino provider account by provider ID' })
  @TransformResponse(SubscriptionReferralUserResponse)
  @Post('/custom/connect')
  public async connectCustom(
    @User() user: Express.User,
    @Body() body: ConnectCustomUserBody,
  ): Promise<SubscriptionReferralUserResponse> {
    return await this.connectionsUserService.connect(user.id, body.creatorId, body.providerId, body);
  }
}
