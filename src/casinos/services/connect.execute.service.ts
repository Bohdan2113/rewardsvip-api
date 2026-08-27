import { CasinoProviderEnum } from 'prisma/seed/lists/casinos-providers.list';
import { Injectable } from '@nestjs/common';
import { BetBoltCommonService } from './providers/betbolt.common.service';
import { ChipsCommonService } from './providers/chips.common.service';
import { CSBattleCommonService } from './providers/csbattle.common.service';
import { CsgoBigCommonService } from './providers/csgobig.common.service';
import { CsgoEmpireCommonService } from './providers/csgoempire.common.service';
import { CsgoGemCommonService } from './providers/csgogem.common.service';
import { CsgoldCommonService } from './providers/csgold.common.service';
import { CSGOWinCommonService } from './providers/csgowin.common.service';
import { DuelGpCommonService } from './providers/duelgp.common.service';
import { GamdomCommonService } from './providers/gamdom.common.service';
import { LootboxCommonService } from './providers/lootbox.common.service';
import { LuxdropCommonService } from './providers/luxdrop.common.service';
import { PackdrawCommonService } from './providers/packdraw.common.service';
import { PackrushCommonService } from './providers/packrush.common.service';
import { RainCommonService } from './providers/rain.common.service';
import { RazedCommonService } from './providers/razed.common.service';
import { RoobetCommonService } from './providers/roobet.common.service';
import { ShuffleCommonService } from './providers/shuffle.common.service';
import { StakeCommonService } from './providers/stake.common.service';
import { UpgraderCommonService } from './providers/upgrader.common.service';

@Injectable()
export class CasinoConnectExecuteService {
  constructor(
    private readonly betBoltCommonService: BetBoltCommonService,
    private readonly chipsCommonService: ChipsCommonService,
    private readonly csgoBigCommonService: CsgoBigCommonService,
    private readonly csgoEmpireCommonService: CsgoEmpireCommonService,
    private readonly csgoGemCommonService: CsgoGemCommonService,
    private readonly csgoldCommonService: CsgoldCommonService,
    private readonly csgoWinCommonService: CSGOWinCommonService,
    private readonly csBattleCommonService: CSBattleCommonService,
    private readonly duelGpCommonService: DuelGpCommonService,
    private readonly gamdomCommonService: GamdomCommonService,
    private readonly lootboxCommonService: LootboxCommonService,
    private readonly luxdropCommonService: LuxdropCommonService,
    private readonly packdrawCommonService: PackdrawCommonService,
    private readonly packrushCommonService: PackrushCommonService,
    private readonly rainCommonService: RainCommonService,
    private readonly razedCommonService: RazedCommonService,
    private readonly roobetCommonService: RoobetCommonService,
    private readonly shuffleCommonService: ShuffleCommonService,
    private readonly stakeCommonService: StakeCommonService,
    private readonly upgraderCommonService: UpgraderCommonService,
  ) {}

  public async connectionExecute(provider: CasinoProviderEnum, id: string) {
    switch (provider) {
      case CasinoProviderEnum.BETBOLT: {
        return await this.betBoltCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.CHIPS: {
        return await this.chipsCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.CSBATTLE: {
        return await this.csBattleCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.CSGOBIG: {
        return await this.csgoBigCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.CSGOEMPIRE: {
        return await this.csgoEmpireCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.CSGOGEM: {
        return await this.csgoGemCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.CSGOLD: {
        return await this.csgoldCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.CSGOWIN: {
        return await this.csgoWinCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.DUELGP: {
        return await this.duelGpCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.GAMDOM: {
        return await this.gamdomCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.LOOTBOX: {
        return await this.lootboxCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.LUXDROP: {
        return await this.luxdropCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.PACKDRAW: {
        return await this.packdrawCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.PACKRUSH: {
        return await this.packrushCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.RAINBET: {
        return await this.rainCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.RAZED: {
        return await this.razedCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.ROOBET: {
        return await this.roobetCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.SHUFFLE: {
        return await this.shuffleCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.STAKE: {
        return await this.stakeCommonService.syncLeaderboard(id);
      }
      case CasinoProviderEnum.UPGRADER: {
        return await this.upgraderCommonService.syncLeaderboard(id);
      }
    }
  }
}
