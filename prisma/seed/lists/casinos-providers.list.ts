import { ConfigService } from '../../../libs/common/src';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';

export enum CasinoProviderEnum {
  STAKE = 'STAKE',
  CLASH = 'CLASH',
  GAMDOM = 'GAMDOM',
  SHUFFLE = 'SHUFFLE',
  LOOTBOX = 'LOOTBOX',
  LUXDROP = 'LUXDROP',
  PACKDRAW = 'PACKDRAW',
  CSGOEMPIRE = 'CSGOEMPIRE',
  FLAGMAN = 'FLAGMAN',
  VAVADA = 'VAVADA',
  ROOBET = 'ROOBET',
  ROLLBIT = 'ROLLBIT',
  BC_GAME = 'BC_GAME',
  RAINBET = 'RAINBET',
  CHIPS = 'CHIPS',
  THRILL = 'THRILL',
  YEET = 'YEET',
  GOATED = 'GOATED',
  FIVE_HUNDRED = 'FIVE_HUNDRED',
  MONKEY_TILT = 'MONKEY_TILT',
  BLOCKBET = 'BLOCKBET',
  JACKPOT_BET = 'JACKPOT_BET',
  GAMBA = 'GAMBA',
  CASES_GG = 'CASES_GG',
  CSGO_ROLL = 'CSGO_ROLL',
  CSGOBIG = 'CSGOBIG',
  CSGOGEM = 'CSGOGEM',
  PACKRUSH = 'PACKRUSH',
  BETBOLT = 'BETBOLT',
  CSGOLD = 'CSGOLD',
  CSBATTLE = 'CSBATTLE',
  DUELGP = 'DUELGP',
  UPGRADER = 'UPGRADER',
  CSGOWIN = 'CSGOWIN',
  RAZED = 'RAZED',
}

export async function upsertCasinosProviders(prisma: PrismaTransaction, config: ConfigService) {
  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: 'c8fb4a4c-9f4b-45f4-87e7-b0a9124df6a2' },
    update: {
      name: 'Stake',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.STAKE,
      providerImage: new URL('/static/casinos/stake.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: 'c8fb4a4c-9f4b-45f4-87e7-b0a9124df6a2',
      name: 'Stake',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.STAKE,
      providerImage: new URL('/static/casinos/stake.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '0ec22c2e-bf07-45e7-b559-8b2f18583665' },
    update: {
      name: 'Clash',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CLASH,
      providerImage: new URL('/static/casinos/clash-gg.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '0ec22c2e-bf07-45e7-b559-8b2f18583665',
      name: 'Clash',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CLASH,
      providerImage: new URL('/static/casinos/clash-gg.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '482d1c3f-5b8c-4c43-a6d0-0b1e6aacbd08' },
    update: {
      name: 'Gamdom',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.GAMDOM,
      providerImage: new URL('/static/casinos/gamdom.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '482d1c3f-5b8c-4c43-a6d0-0b1e6aacbd08',
      name: 'Gamdom',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.GAMDOM,
      providerImage: new URL('/static/casinos/gamdom.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '66305331-1106-49b6-ab67-5a51e3324aef' },
    update: {
      name: 'Shuffle',
      isIntegrated: true,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.SHUFFLE,
      providerImage: new URL('/static/casinos/shuffle.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '66305331-1106-49b6-ab67-5a51e3324aef',
      name: 'Shuffle',
      isIntegrated: true,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.SHUFFLE,
      providerImage: new URL('/static/casinos/shuffle.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: 'a54bf266-fd5b-4dff-bd36-20456a58e4b6' },
    update: {
      name: 'Lootbox',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.LOOTBOX,
      providerImage: new URL('/static/casinos/lootbox.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: 'a54bf266-fd5b-4dff-bd36-20456a58e4b6',
      name: 'Lootbox',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.LOOTBOX,
      providerImage: new URL('/static/casinos/lootbox.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '79680bfd-9f54-4cd9-a960-99a922781b8f' },
    update: {
      name: 'Luxdrop',
      isIntegrated: true,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.LUXDROP,
      providerImage: new URL('/static/casinos/luxdrop.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '79680bfd-9f54-4cd9-a960-99a922781b8f',
      name: 'Luxdrop',
      isIntegrated: true,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.LUXDROP,
      providerImage: new URL('/static/casinos/luxdrop.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: 'e709b2f6-2abf-422f-9725-c033936eeede' },
    update: {
      name: 'Packdraw',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.PACKDRAW,
      providerImage: new URL('/static/casinos/packdraw.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: 'e709b2f6-2abf-422f-9725-c033936eeede',
      name: 'Packdraw',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.PACKDRAW,
      providerImage: new URL('/static/casinos/packdraw.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '8d4e5b1c-c35e-4a2c-bdc0-1c7dbad6eae3' },
    update: {
      name: 'CSGOempire',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSGOEMPIRE,
      providerImage: new URL('/static/casinos/csgo-empire.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '8d4e5b1c-c35e-4a2c-bdc0-1c7dbad6eae3',
      name: 'CSGOempire',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSGOEMPIRE,
      providerImage: new URL('/static/casinos/csgo-empire.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: 'dc26ac16-6643-4ad0-8c2c-1bd68b03710a' },
    update: {
      name: 'Flagman',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.FLAGMAN,
      providerImage: new URL('/static/casinos/flagman.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: 'dc26ac16-6643-4ad0-8c2c-1bd68b03710a',
      name: 'Flagman',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.FLAGMAN,
      providerImage: new URL('/static/casinos/flagman.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '1a4b9997-c688-4e01-9722-78e1da8cb83f' },
    update: {
      name: 'Vavada',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.VAVADA,
      providerImage: new URL('/static/casinos/vavada.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '1a4b9997-c688-4e01-9722-78e1da8cb83f',
      name: 'Vavada',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.VAVADA,
      providerImage: new URL('/static/casinos/vavada.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '79626ee9-908d-4aae-b9b4-6010184110a4' },
    update: {
      name: 'Roobet',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.ROOBET,
      providerImage: new URL('/static/casinos/roobet.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '79626ee9-908d-4aae-b9b4-6010184110a4',
      name: 'Roobet',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.ROOBET,
      providerImage: new URL('/static/casinos/roobet.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '3c36ff1d-4988-4268-8a2b-909886b5e110' },
    update: {
      name: 'Rollbit',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.ROLLBIT,
      providerImage: new URL('/static/casinos/rollbit.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '3c36ff1d-4988-4268-8a2b-909886b5e110',
      name: 'Rollbit',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.ROLLBIT,
      providerImage: new URL('/static/casinos/rollbit.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: 'd38916fc-39c4-421a-b7de-711a53b43d09' },
    update: {
      name: 'BC.GAME',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.BC_GAME,
      providerImage: new URL('/static/casinos/bc-game.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: 'd38916fc-39c4-421a-b7de-711a53b43d09',
      name: 'BC.GAME',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.BC_GAME,
      providerImage: new URL('/static/casinos/bc-game.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '8c2306b3-34f2-4d21-b692-be948fcbc201' },
    update: {
      name: 'Rainbet',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.RAINBET,
      providerImage: new URL('/static/casinos/rainbet.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '8c2306b3-34f2-4d21-b692-be948fcbc201',
      name: 'Rainbet',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.RAINBET,
      providerImage: new URL('/static/casinos/rainbet.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '3f1e4824-2eea-4d10-a313-06da4411ff29' },
    update: {
      name: 'Chips',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CHIPS,
      providerImage: new URL('/static/casinos/chips.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '3f1e4824-2eea-4d10-a313-06da4411ff29',
      name: 'Chips',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CHIPS,
      providerImage: new URL('/static/casinos/chips.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '43d2516c-e2ba-417a-9df8-69fa2f2022fb' },
    update: {
      name: 'Thrill',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.THRILL,
      providerImage: new URL('/static/casinos/thrill.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '43d2516c-e2ba-417a-9df8-69fa2f2022fb',
      name: 'Thrill',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.THRILL,
      providerImage: new URL('/static/casinos/thrill.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '27973d47-48bc-495b-83ea-507b38c2b1bf' },
    update: {
      name: 'Yeet',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.YEET,
      providerImage: new URL('/static/casinos/yeet.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '27973d47-48bc-495b-83ea-507b38c2b1bf',
      name: 'Yeet',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.YEET,
      providerImage: new URL('/static/casinos/yeet.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '6e8fed29-03d0-4d14-b47b-25bc1eec61f9' },
    update: {
      name: 'Goated',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.GOATED,
      providerImage: new URL('/static/casinos/goated.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '6e8fed29-03d0-4d14-b47b-25bc1eec61f9',
      name: 'Goated',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.GOATED,
      providerImage: new URL('/static/casinos/goated.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: 'ca083076-c9da-44e0-b92c-d0121ccfbb6b' },
    update: {
      name: '500 Casino',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.FIVE_HUNDRED,
      providerImage: new URL('/static/casinos/five-hundred.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: 'ca083076-c9da-44e0-b92c-d0121ccfbb6b',
      name: '500 Casino',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.FIVE_HUNDRED,
      providerImage: new URL('/static/casinos/five-hundred.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '6171f465-3597-49af-a6f0-e3823cc4a534' },
    update: {
      name: 'Monkey Tilt',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.MONKEY_TILT,
      providerImage: new URL('/static/casinos/monkey-tilt.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '6171f465-3597-49af-a6f0-e3823cc4a534',
      name: 'Monkey Tilt',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.MONKEY_TILT,
      providerImage: new URL('/static/casinos/monkey-tilt.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '64956791-be51-4172-a743-78bf1282e965' },
    update: {
      name: 'BlockBet',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.BLOCKBET,
      providerImage: new URL('/static/casinos/blockbet.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '64956791-be51-4172-a743-78bf1282e965',
      name: 'BlockBet',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.BLOCKBET,
      providerImage: new URL('/static/casinos/blockbet.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: 'a98f78b4-b1ce-4ab2-a628-782dcc5eecba' },
    update: {
      name: 'Jackpot.bet',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.JACKPOT_BET,
      providerImage: new URL('/static/casinos/jackpot-bet.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: 'a98f78b4-b1ce-4ab2-a628-782dcc5eecba',
      name: 'Jackpot.bet',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.JACKPOT_BET,
      providerImage: new URL('/static/casinos/jackpot-bet.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '7536162b-85f8-4c45-9d94-f76304ffb17b' },
    update: {
      name: 'Gamba',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.GAMBA,
      providerImage: new URL('/static/casinos/gamba.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '7536162b-85f8-4c45-9d94-f76304ffb17b',
      name: 'Gamba',
      isIntegrated: false,
      experienceCoefficient: 1,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.GAMBA,
      providerImage: new URL('/static/casinos/gamba.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: 'fd21bf8f-ce63-4c7f-ab16-61b8c6f164e5' },
    update: {
      name: 'Cases.gg',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CASES_GG,
      providerImage: new URL('/static/casinos/cases-gg.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: 'fd21bf8f-ce63-4c7f-ab16-61b8c6f164e5',
      name: 'Cases.gg',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CASES_GG,
      providerImage: new URL('/static/casinos/cases-gg.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '90d9a02a-27ef-4ed7-af24-c68f4b38db92' },
    update: {
      name: 'CSGO Roll',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSGO_ROLL,
      providerImage: new URL('/static/casinos/csgo-roll.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '90d9a02a-27ef-4ed7-af24-c68f4b38db92',
      name: 'CSGO Roll',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSGO_ROLL,
      providerImage: new URL('/static/casinos/csgo-roll.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '2fe60f6a-af84-46fa-9f6d-59a1a32fc2d9' },
    update: {
      name: 'CSGOBIG',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSGOBIG,
      providerImage: new URL('/static/casinos/csgobig.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '2fe60f6a-af84-46fa-9f6d-59a1a32fc2d9',
      name: 'CSGOBIG',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSGOBIG,
      providerImage: new URL('/static/casinos/csgobig.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '5592e51c-e096-40bd-93ce-72e61107a045' },
    update: {
      name: 'CSGOGEM',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSGOGEM,
      providerImage: new URL('/static/casinos/csgogem.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '5592e51c-e096-40bd-93ce-72e61107a045',
      name: 'CSGOGEM',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSGOGEM,
      providerImage: new URL('/static/casinos/csgogem.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '804298d6-9a2e-46d4-b237-ffc8c942a65e' },
    update: {
      name: 'Packrush',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.PACKRUSH,
      providerImage: new URL('/static/casinos/packrush.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '804298d6-9a2e-46d4-b237-ffc8c942a65e',
      name: 'Packrush',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.PACKRUSH,
      providerImage: new URL('/static/casinos/packrush.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: 'ac0dd075-93d0-4ddd-8f4a-1e52fed8dfdd' },
    update: {
      name: 'BetBolt',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.BETBOLT,
      providerImage: new URL('/static/casinos/betbolt.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: 'ac0dd075-93d0-4ddd-8f4a-1e52fed8dfdd',
      name: 'BetBolt',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.BETBOLT,
      providerImage: new URL('/static/casinos/betbolt.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: 'dd245d91-c8bd-4298-a047-6e01fd1db8e0' },
    update: {
      name: 'CSGold',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSGOLD,
      providerImage: new URL('/static/casinos/csgold.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: 'dd245d91-c8bd-4298-a047-6e01fd1db8e0',
      name: 'CSGold',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSGOLD,
      providerImage: new URL('/static/casinos/csgold.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '0efc7ace-e7f2-480f-b601-f82b30db036b' },
    update: {
      name: 'CSBattle',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSBATTLE,
      providerImage: new URL('/static/casinos/csbattle.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '0efc7ace-e7f2-480f-b601-f82b30db036b',
      name: 'CSBattle',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSBATTLE,
      providerImage: new URL('/static/casinos/csbattle.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: 'ac94cdf3-c6f1-4592-9a4f-a08235fdd8d2' },
    update: {
      name: 'DuelGP',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.DUELGP,
      providerImage: new URL('/static/casinos/duel-gp.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: 'ac94cdf3-c6f1-4592-9a4f-a08235fdd8d2',
      name: 'DuelGP',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.DUELGP,
      providerImage: new URL('/static/casinos/duel-gp.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: 'a1bc3198-c707-48f4-94ed-0611ee84f7e1' },
    update: {
      name: 'Upgrader',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.UPGRADER,
      providerImage: new URL('/static/casinos/upgrader.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: 'a1bc3198-c707-48f4-94ed-0611ee84f7e1',
      name: 'Upgrader',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.UPGRADER,
      providerImage: new URL('/static/casinos/upgrader.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '65e3aebc-70eb-481f-ba6a-7423f59d82b7' },
    update: {
      name: 'CSGOWin',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSGOWIN,
      providerImage: new URL('/static/casinos/csgowin.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '65e3aebc-70eb-481f-ba6a-7423f59d82b7',
      name: 'CSGOWin',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.CSGOWIN,
      providerImage: new URL('/static/casinos/csgowin.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });

  await prisma.casinoProvider.upsert({
    select: { id: true },
    where: { id: '875a2788-feac-47fe-be13-48ab77665128' },
    update: {
      name: 'Razed',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.RAZED,
      providerImage: new URL('/static/casinos/razed.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
    create: {
      id: '875a2788-feac-47fe-be13-48ab77665128',
      name: 'Razed',
      isIntegrated: false,
      experienceCoefficient: 3.5,
      wagerCoefficient: 1,
      default: CasinoProviderEnum.RAZED,
      providerImage: new URL('/static/casinos/razed.svg', config.get('APP_BE_ORIGIN')).toString(),
    },
  });
}
