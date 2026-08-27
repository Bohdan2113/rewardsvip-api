import { ConfigService } from '../../../libs/common/src';
import { ChallengeType, CheckType } from '../../../libs/common/src/prisma/.generated/client';
import { WalletType } from '../../../libs/common/src/prisma/.generated/enums';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';

export async function upsertChallengesTemplates(prisma: PrismaTransaction, config: ConfigService) {
  // AUTO - STREAMER
  await prisma.challengeTemplate.upsert({
    select: { id: true },
    where: { id: 'd715022a-f972-4e9c-b703-2f1ef03545cd' },
    create: {
      id: 'd715022a-f972-4e9c-b703-2f1ef03545cd',
      title: 'Watch Kick stream',
      description: 'Kick',
      type: ChallengeType.TIME_BASED,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      providerId: 'd8e703d1-9d73-41ed-a396-f6e81b314583',
    },
    update: {
      id: 'd715022a-f972-4e9c-b703-2f1ef03545cd',
      type: ChallengeType.TIME_BASED,
      title: 'Watch Kick stream',
      description: 'Kick',
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      providerId: 'd8e703d1-9d73-41ed-a396-f6e81b314583',
    },
  });
  await prisma.challengeTemplate.upsert({
    select: { id: true },
    where: { id: '57bbf773-a698-46a0-a9af-21ffe2a25c58' },
    create: {
      id: '57bbf773-a698-46a0-a9af-21ffe2a25c58',
      title: 'Watch Twitch stream',
      description: 'Twitch',
      type: ChallengeType.TIME_BASED,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      providerId: 'f6dde1db-2028-48b0-b10e-4145c170f1e4',
    },
    update: {
      id: '57bbf773-a698-46a0-a9af-21ffe2a25c58',
      title: 'Watch Twitch stream',
      description: 'Twitch',
      type: ChallengeType.TIME_BASED,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      providerId: 'f6dde1db-2028-48b0-b10e-4145c170f1e4',
    },
  });
  await prisma.challengeTemplate.upsert({
    select: { id: true },
    where: { id: '883ea745-ab99-48c5-9114-e8bc636c10bc' },
    create: {
      id: '883ea745-ab99-48c5-9114-e8bc636c10bc',
      title: 'Subscribe to Discord',
      description: 'Discord',
      type: ChallengeType.SUBSCRIBE,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      providerId: 'd662c69a-3e4a-42aa-aabe-cee032fb8e22',
    },
    update: {
      id: '883ea745-ab99-48c5-9114-e8bc636c10bc',
      title: 'Subscribe to Discord',
      description: 'Discord',
      type: ChallengeType.SUBSCRIBE,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      providerId: 'd662c69a-3e4a-42aa-aabe-cee032fb8e22',
    },
  });
  await prisma.challengeTemplate.upsert({
    select: { id: true },
    where: { id: 'a7c33df2-e80e-4eee-9b38-23a522048762' },
    create: {
      id: 'a7c33df2-e80e-4eee-9b38-23a522048762',
      title: 'Login',
      description: 'Login',
      type: ChallengeType.LOGIN,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      isDisabled: true,
      providerId: '90f8e532-b46e-4cb6-80f1-3d42cdcd8ab2',
    },
    update: {
      id: 'a7c33df2-e80e-4eee-9b38-23a522048762',
      title: 'Login',
      description: 'Login',
      type: ChallengeType.LOGIN,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      isDisabled: true,
      providerId: '90f8e532-b46e-4cb6-80f1-3d42cdcd8ab2',
    },
  });
  await prisma.challengeTemplate.upsert({
    select: { id: true },
    where: { id: 'd7769055-626f-459a-9a64-1c92092ec14a' },
    create: {
      id: 'd7769055-626f-459a-9a64-1c92092ec14a',
      title: 'Profile',
      description: 'Profile',
      type: ChallengeType.PROFILE,
      serviceType: WalletType.STREAMER,
      isDisabled: true,
      checkType: CheckType.AUTO,
      providerId: '90f8e532-b46e-4cb6-80f1-3d42cdcd8ab2',
    },
    update: {
      id: 'd7769055-626f-459a-9a64-1c92092ec14a',
      title: 'Profile',
      description: 'Profile',
      type: ChallengeType.PROFILE,
      serviceType: WalletType.STREAMER,
      isDisabled: true,
      checkType: CheckType.AUTO,
      providerId: '90f8e532-b46e-4cb6-80f1-3d42cdcd8ab2',
    },
  });
  await prisma.challengeTemplate.upsert({
    select: { id: true },
    where: { id: '364374f0-ae83-4832-8b76-09624d3f53d8' },
    create: {
      id: '364374f0-ae83-4832-8b76-09624d3f53d8',
      title: 'Level',
      description: 'Level',
      type: ChallengeType.LEVEL,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      providerId: '90f8e532-b46e-4cb6-80f1-3d42cdcd8ab2',
    },
    update: {
      id: '364374f0-ae83-4832-8b76-09624d3f53d8',
      title: 'Level',
      description: 'Level',
      type: ChallengeType.LEVEL,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      providerId: '90f8e532-b46e-4cb6-80f1-3d42cdcd8ab2',
    },
  });

  // AUTO WAGER
  await prisma.challengeTemplate.upsert({
    select: { id: true },
    where: { id: '117ac618-f40e-41ff-a6cb-ff2a73f966ed' },
    create: {
      id: '117ac618-f40e-41ff-a6cb-ff2a73f966ed',
      title: 'LuxDrop',
      description: 'Wager LuxDrop',
      type: ChallengeType.WAGER,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      providerId: 'e98a58d6-6d7d-44f5-ba5b-122d606a6143',
    },
    update: {
      id: '117ac618-f40e-41ff-a6cb-ff2a73f966ed',
      title: 'LuxDrop',
      description: 'Wager LuxDrop',
      type: ChallengeType.WAGER,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      providerId: 'e98a58d6-6d7d-44f5-ba5b-122d606a6143',
    },
  });
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'c49f55ca-ea1a-4897-809e-5201df78cc5e' },
  //   create: {
  //     id: 'c49f55ca-ea1a-4897-809e-5201df78cc5e',
  //     title: 'PackDraw',
  //     description: 'Wager PackDraw',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '092b82a4-f23a-408d-ba57-11515a9c43d0',
  //   },
  //   update: {
  //     id: 'c49f55ca-ea1a-4897-809e-5201df78cc5e',
  //     title: 'PackDraw',
  //     description: 'Wager PackDraw',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '092b82a4-f23a-408d-ba57-11515a9c43d0',
  //   },
  // });
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'c3f84617-aec7-4912-a000-06891a894ab6' },
  //   create: {
  //     id: 'c3f84617-aec7-4912-a000-06891a894ab6',
  //     title: 'OPDuel',
  //     description: 'Wager OPDuel',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'a7a5524d-20aa-405c-9199-a3203eb01a2c',
  //     isDisabled: false,
  //   },
  //   update: {
  //     id: 'c3f84617-aec7-4912-a000-06891a894ab6',
  //     title: 'OPDuel',
  //     description: 'Wager OPDuel',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'a7a5524d-20aa-405c-9199-a3203eb01a2c',
  //     isDisabled: false,
  //   },
  // });

  // MANUAL WAGER
  await prisma.challengeTemplate.upsert({
    select: { id: true },
    where: { id: '75d7bbdc-d32f-45fa-a6b6-2f166c3858f2' },
    create: {
      id: '75d7bbdc-d32f-45fa-a6b6-2f166c3858f2',
      title: 'LuxDrop',
      description: 'Wager LuxDrop',
      type: ChallengeType.WAGER,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.MANUAL,
      providerId: 'e98a58d6-6d7d-44f5-ba5b-122d606a6143',
    },
    update: {
      id: '75d7bbdc-d32f-45fa-a6b6-2f166c3858f2',
      title: 'LuxDrop',
      description: 'Wager LuxDrop',
      type: ChallengeType.WAGER,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.MANUAL,
      providerId: 'e98a58d6-6d7d-44f5-ba5b-122d606a6143',
    },
  });
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '16badb67-f18b-4365-a06e-66fa7681083e' },
  //   create: {
  //     id: '16badb67-f18b-4365-a06e-66fa7681083e',
  //     title: 'PackDraw',
  //     description: 'Wager PackDraw',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '092b82a4-f23a-408d-ba57-11515a9c43d0',
  //   },
  //   update: {
  //     id: '16badb67-f18b-4365-a06e-66fa7681083e',
  //     title: 'PackDraw',
  //     description: 'Wager PackDraw',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '092b82a4-f23a-408d-ba57-11515a9c43d0',
  //   },
  // });
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '18396a2a-62a9-43f0-8332-8b6ad5ba208a' },
  //   create: {
  //     id: '18396a2a-62a9-43f0-8332-8b6ad5ba208a',
  //     title: 'OPDuel',
  //     description: 'Wager OPDuel',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'a7a5524d-20aa-405c-9199-a3203eb01a2c',
  //     isDisabled: false,
  //   },
  //   update: {
  //     id: '18396a2a-62a9-43f0-8332-8b6ad5ba208a',
  //     title: 'OPDuel',
  //     description: 'Wager OPDuel',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'a7a5524d-20aa-405c-9199-a3203eb01a2c',
  //     isDisabled: false,
  //   },
  // });

  // MANUAL
  await prisma.challengeTemplate.upsert({
    select: { id: true },
    where: { id: '0fed81c8-8790-43a5-88a2-639e3bf133f6' },
    create: {
      id: '0fed81c8-8790-43a5-88a2-639e3bf133f6',
      title: 'My сhallenge',
      description: 'Other',
      type: ChallengeType.ARBITRARY,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.MANUAL,
      providerId: '5b457372-68ac-4c92-bfef-ce5fd80a19e7',
    },
    update: {
      id: '0fed81c8-8790-43a5-88a2-639e3bf133f6',
      title: 'My сhallenge',
      description: 'Other',
      type: ChallengeType.ARBITRARY,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.MANUAL,
      providerId: '5b457372-68ac-4c92-bfef-ce5fd80a19e7',
    },
  });

  // AUTO WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '489fc5a1-aedf-475f-a6d1-39208e4ebb42' },
  //   create: {
  //     id: '489fc5a1-aedf-475f-a6d1-39208e4ebb42',
  //     title: 'GamDom',
  //     description: 'Wager GamDom',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '08b0f445-e4da-4e80-83c2-c96f60b0e2b2',
  //   },
  //   update: {
  //     id: '489fc5a1-aedf-475f-a6d1-39208e4ebb42',
  //     title: 'GamDom',
  //     description: 'Wager GamDom',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '08b0f445-e4da-4e80-83c2-c96f60b0e2b2',
  //   },
  // });
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '53a154d7-6222-46be-a7ef-f82151484c15' },
  //   create: {
  //     id: '53a154d7-6222-46be-a7ef-f82151484c15',
  //     title: 'LootBox',
  //     description: 'Wager LootBox',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '16ddf3a8-dac7-4aca-a7d7-cce65ac8643c',
  //   },
  //   update: {
  //     id: '53a154d7-6222-46be-a7ef-f82151484c15',
  //     title: 'LootBox',
  //     description: 'Wager LootBox',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '16ddf3a8-dac7-4aca-a7d7-cce65ac8643c',
  //   },
  // });

  // MANUAL WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '26d2b61b-5fa0-4368-b74d-e0d1555c1f1f' },
  //   create: {
  //     id: '26d2b61b-5fa0-4368-b74d-e0d1555c1f1f',
  //     title: 'GamDom',
  //     description: 'Wager GamDom',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '08b0f445-e4da-4e80-83c2-c96f60b0e2b2',
  //   },
  //   update: {
  //     id: '26d2b61b-5fa0-4368-b74d-e0d1555c1f1f',
  //     title: 'GamDom',
  //     description: 'Wager GamDom',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '08b0f445-e4da-4e80-83c2-c96f60b0e2b2',
  //   },
  // });
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'c548eade-477c-45ec-86de-a774d7bb6ef9' },
  //   create: {
  //     id: 'c548eade-477c-45ec-86de-a774d7bb6ef9',
  //     title: 'LootBox',
  //     description: 'Wager LootBox',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '16ddf3a8-dac7-4aca-a7d7-cce65ac8643c',
  //   },
  //   update: {
  //     id: 'c548eade-477c-45ec-86de-a774d7bb6ef9',
  //     title: 'LootBox',
  //     description: 'Wager LootBox',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '16ddf3a8-dac7-4aca-a7d7-cce65ac8643c',
  //   },
  // });

  // AUTO WAGER
  await prisma.challengeTemplate.upsert({
    select: { id: true },
    where: { id: 'a9c910c5-e0ce-4253-b620-95872fc3c4f9' },
    create: {
      id: 'a9c910c5-e0ce-4253-b620-95872fc3c4f9',
      title: 'Shuffle',
      description: 'Wager Shuffle',
      type: ChallengeType.WAGER,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      providerId: '1c4e6ddc-d6c9-4e58-a808-2b22b476a310',
    },
    update: {
      id: 'a9c910c5-e0ce-4253-b620-95872fc3c4f9',
      title: 'Shuffle',
      description: 'Wager Shuffle',
      type: ChallengeType.WAGER,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.AUTO,
      providerId: '1c4e6ddc-d6c9-4e58-a808-2b22b476a310',
    },
  });

  // MANUAL WAGER
  await prisma.challengeTemplate.upsert({
    select: { id: true },
    where: { id: '56f17127-7785-45de-9dfb-54355f889ebf' },
    create: {
      id: '56f17127-7785-45de-9dfb-54355f889ebf',
      title: 'Shuffle',
      description: 'Wager Shuffle',
      type: ChallengeType.WAGER,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.MANUAL,
      providerId: '1c4e6ddc-d6c9-4e58-a808-2b22b476a310',
    },
    update: {
      id: '56f17127-7785-45de-9dfb-54355f889ebf',
      title: 'Shuffle',
      description: 'Wager Shuffle',
      type: ChallengeType.WAGER,
      serviceType: WalletType.STREAMER,
      checkType: CheckType.MANUAL,
      providerId: '1c4e6ddc-d6c9-4e58-a808-2b22b476a310',
    },
  });

  // AUTO WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '35930381-d219-468c-b8f7-20a40ba99579' },
  //   create: {
  //     id: '35930381-d219-468c-b8f7-20a40ba99579',
  //     title: 'Flagman',
  //     description: 'Wager Flagman',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '1fa939ff-50d6-46e3-aa2a-2d7b471ca8c2',
  //   },
  //   update: {
  //     id: '35930381-d219-468c-b8f7-20a40ba99579',
  //     title: 'Flagman',
  //     description: 'Wager Flagman',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '1fa939ff-50d6-46e3-aa2a-2d7b471ca8c2',
  //   },
  // });

  // MANUAL WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'fcec02c8-2688-44c5-94c7-c925d1b36c98' },
  //   create: {
  //     id: 'fcec02c8-2688-44c5-94c7-c925d1b36c98',
  //     title: 'Flagman',
  //     description: 'Wager Flagman',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '1fa939ff-50d6-46e3-aa2a-2d7b471ca8c2',
  //   },
  //   update: {
  //     id: 'fcec02c8-2688-44c5-94c7-c925d1b36c98',
  //     title: 'Flagman',
  //     description: 'Wager Flagman',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '1fa939ff-50d6-46e3-aa2a-2d7b471ca8c2',
  //   },
  // });

  // AUTO WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'cdcedaea-7d9e-4a11-bc1f-afe95d99ad9b' },
  //   create: {
  //     id: 'cdcedaea-7d9e-4a11-bc1f-afe95d99ad9b',
  //     title: 'Stake.US',
  //     description: 'Wager Stake.US',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '0ac4bbdc-ff93-4809-a036-b9982e6eb69b',
  //   },
  //   update: {
  //     id: 'cdcedaea-7d9e-4a11-bc1f-afe95d99ad9b',
  //     title: 'Stake.US',
  //     description: 'Wager Stake.US',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '0ac4bbdc-ff93-4809-a036-b9982e6eb69b',
  //   },
  // });

  // MANUAL WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '76bda6ff-c13d-41c2-939b-5928db2cb17d' },
  //   create: {
  //     id: '76bda6ff-c13d-41c2-939b-5928db2cb17d',
  //     title: 'Stake.US',
  //     description: 'Wager Stake.US',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '0ac4bbdc-ff93-4809-a036-b9982e6eb69b',
  //   },
  //   update: {
  //     id: '76bda6ff-c13d-41c2-939b-5928db2cb17d',
  //     title: 'Flagman',
  //     description: 'Wager Stake.US',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '0ac4bbdc-ff93-4809-a036-b9982e6eb69b',
  //   },
  // });

  // AUTO WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'c81f273c-2d37-4453-ac90-5faf5a780cd2' },
  //   create: {
  //     id: 'c81f273c-2d37-4453-ac90-5faf5a780cd2',
  //     title: 'Vavada',
  //     description: 'Wager Vavada',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '129ac21b-1832-4fd6-8706-bd1ea41abede',
  //   },
  //   update: {
  //     id: 'c81f273c-2d37-4453-ac90-5faf5a780cd2',
  //     title: 'Vavada',
  //     description: 'Wager Vavada',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '129ac21b-1832-4fd6-8706-bd1ea41abede',
  //   },
  // });

  // MANUAL WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'd8dbeb6f-eb74-41b0-ace2-3cfcbfa397fb' },
  //   create: {
  //     id: 'd8dbeb6f-eb74-41b0-ace2-3cfcbfa397fb',
  //     title: 'Vavada',
  //     description: 'Wager Vavada',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '129ac21b-1832-4fd6-8706-bd1ea41abede',
  //   },
  //   update: {
  //     id: 'd8dbeb6f-eb74-41b0-ace2-3cfcbfa397fb',
  //     title: 'Flagman',
  //     description: 'Wager Vavada',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '129ac21b-1832-4fd6-8706-bd1ea41abede',
  //   },
  // });

  // AUTO WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '8e796bae-0c50-455a-b63a-f469fe01a955' },
  //   create: {
  //     id: '8e796bae-0c50-455a-b63a-f469fe01a955',
  //     title: 'Roobet',
  //     description: 'Wager Roobet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'c1061239-21ca-49cd-8f11-ce14c2a3e61a',
  //   },
  //   update: {
  //     id: '8e796bae-0c50-455a-b63a-f469fe01a955',
  //     title: 'Roobet',
  //     description: 'Wager Roobet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'c1061239-21ca-49cd-8f11-ce14c2a3e61a',
  //   },
  // });

  // MANUAL WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'c70343ee-92f6-4343-a08c-2472e0ca81b8' },
  //   create: {
  //     id: 'c70343ee-92f6-4343-a08c-2472e0ca81b8',
  //     title: 'Roobet',
  //     description: 'Wager Roobet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'c1061239-21ca-49cd-8f11-ce14c2a3e61a',
  //   },
  //   update: {
  //     id: 'c70343ee-92f6-4343-a08c-2472e0ca81b8',
  //     title: 'Roobet',
  //     description: 'Wager Roobet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'c1061239-21ca-49cd-8f11-ce14c2a3e61a',
  //   },
  // });

  // AUTO WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '04c8805b-ec67-4788-979d-071c756e6ab6' },
  //   create: {
  //     id: '04c8805b-ec67-4788-979d-071c756e6ab6',
  //     title: 'Rollbit',
  //     description: 'Wager Rollbit',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'a59f35fc-11fc-402b-a2d8-5f2ec9347ef0',
  //   },
  //   update: {
  //     id: '04c8805b-ec67-4788-979d-071c756e6ab6',
  //     title: 'Rollbit',
  //     description: 'Wager Rollbit',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'a59f35fc-11fc-402b-a2d8-5f2ec9347ef0',
  //   },
  // });

  // MANUAL WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '2fd9ff34-9555-4080-b83c-8501274c058e' },
  //   create: {
  //     id: '2fd9ff34-9555-4080-b83c-8501274c058e',
  //     title: 'Rollbit',
  //     description: 'Wager Rollbit',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'a59f35fc-11fc-402b-a2d8-5f2ec9347ef0',
  //   },
  //   update: {
  //     id: '2fd9ff34-9555-4080-b83c-8501274c058e',
  //     title: 'Rollbit',
  //     description: 'Wager Rollbit',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'a59f35fc-11fc-402b-a2d8-5f2ec9347ef0',
  //   },
  // });

  // AUTO WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'f249a96e-972c-4f61-a42a-f9628b7c948d' },
  //   create: {
  //     id: 'f249a96e-972c-4f61-a42a-f9628b7c948d',
  //     title: 'BC.GAME',
  //     description: 'Wager BC.GAME',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '525958e9-c4c0-4c83-95f6-0ca54961c95a',
  //   },
  //   update: {
  //     id: 'f249a96e-972c-4f61-a42a-f9628b7c948d',
  //     title: 'BC.GAME',
  //     description: 'Wager BC.GAME',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '525958e9-c4c0-4c83-95f6-0ca54961c95a',
  //   },
  // });

  // MANUAL WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '05399dd4-7ec5-429a-b42a-2b709754e64e' },
  //   create: {
  //     id: '05399dd4-7ec5-429a-b42a-2b709754e64e',
  //     title: 'BC.GAME',
  //     description: 'Wager BC.GAME',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '525958e9-c4c0-4c83-95f6-0ca54961c95a',
  //   },
  //   update: {
  //     id: '05399dd4-7ec5-429a-b42a-2b709754e64e',
  //     title: 'BC.GAME',
  //     description: 'Wager BC.GAME',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '525958e9-c4c0-4c83-95f6-0ca54961c95a',
  //   },
  // });

  // AUTO WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '92a1f126-b52f-40fc-a05c-66d0ccca87d7' },
  //   create: {
  //     id: '92a1f126-b52f-40fc-a05c-66d0ccca87d7',
  //     title: 'Rainbet',
  //     description: 'Wager Rainbet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '6692e984-1f09-436d-9ade-e21f3092c047',
  //   },
  //   update: {
  //     id: '92a1f126-b52f-40fc-a05c-66d0ccca87d7',
  //     title: 'Rainbet',
  //     description: 'Wager Rainbet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '6692e984-1f09-436d-9ade-e21f3092c047',
  //   },
  // });

  // MANUAL WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '52c42645-3b08-48da-b3a2-503c7e36a94e' },
  //   create: {
  //     id: '52c42645-3b08-48da-b3a2-503c7e36a94e',
  //     title: 'Rainbet',
  //     description: 'Wager Rainbet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '6692e984-1f09-436d-9ade-e21f3092c047',
  //   },
  //   update: {
  //     id: '52c42645-3b08-48da-b3a2-503c7e36a94e',
  //     title: 'Rainbet',
  //     description: 'Wager Rainbet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '6692e984-1f09-436d-9ade-e21f3092c047',
  //   },
  // });

  // AUTO WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '293f9a65-810f-46b9-ad8d-ac8001ae17b0' },
  //   create: {
  //     id: '293f9a65-810f-46b9-ad8d-ac8001ae17b0',
  //     title: 'Chips',
  //     description: 'Wager Chips',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '7a46a497-1f7a-4e4c-9c46-8001c1e64e61',
  //   },
  //   update: {
  //     id: '293f9a65-810f-46b9-ad8d-ac8001ae17b0',
  //     title: 'Chips',
  //     description: 'Wager Chips',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '7a46a497-1f7a-4e4c-9c46-8001c1e64e61',
  //   },
  // });

  // MANUAL WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'bd9b7d8b-045d-42db-bcb5-f586849fd093' },
  //   create: {
  //     id: 'bd9b7d8b-045d-42db-bcb5-f586849fd093',
  //     title: 'Chips',
  //     description: 'Wager Chips',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '7a46a497-1f7a-4e4c-9c46-8001c1e64e61',
  //   },
  //   update: {
  //     id: 'bd9b7d8b-045d-42db-bcb5-f586849fd093',
  //     title: 'Chips',
  //     description: 'Wager Chips',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '7a46a497-1f7a-4e4c-9c46-8001c1e64e61',
  //   },
  // });

  // AUTO WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '8b49235b-6a16-4f4f-a167-2ae13b679594' },
  //   create: {
  //     id: '8b49235b-6a16-4f4f-a167-2ae13b679594',
  //     title: 'Cases.gg',
  //     description: 'Wager Cases.gg',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '19ce12fb-f745-46f5-ad48-ebb099396c6e',
  //   },
  //   update: {
  //     id: '8b49235b-6a16-4f4f-a167-2ae13b679594',
  //     title: 'Cases.gg',
  //     description: 'Wager Cases.gg',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '19ce12fb-f745-46f5-ad48-ebb099396c6e',
  //   },
  // });

  // MANUAL WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'd16c32b7-d9ae-4b38-8f84-8b0415d4a381' },
  //   create: {
  //     id: 'd16c32b7-d9ae-4b38-8f84-8b0415d4a381',
  //     title: 'Cases.gg',
  //     description: 'Wager Cases.gg',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '19ce12fb-f745-46f5-ad48-ebb099396c6e',
  //   },
  //   update: {
  //     id: 'd16c32b7-d9ae-4b38-8f84-8b0415d4a381',
  //     title: 'Cases.gg',
  //     description: 'Wager Cases.gg',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '19ce12fb-f745-46f5-ad48-ebb099396c6e',
  //   },
  // });

  // AUTO WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'f20da049-b6ac-4a35-afd7-dc413c8693d9' },
  //   create: {
  //     id: 'f20da049-b6ac-4a35-afd7-dc413c8693d9',
  //     title: 'CSGO Roll',
  //     description: 'Wager CSGO Roll',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'f2e9b508-abd5-4d87-bed5-f813519c5a6e',
  //   },
  //   update: {
  //     id: 'f20da049-b6ac-4a35-afd7-dc413c8693d9',
  //     title: 'CSGO Roll',
  //     description: 'Wager CSGO Roll',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'f2e9b508-abd5-4d87-bed5-f813519c5a6e',
  //   },
  // });

  // MANUAL WAGER
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'd54a2cfb-d5f8-4b5a-a90f-863aab25bea0' },
  //   create: {
  //     id: 'd54a2cfb-d5f8-4b5a-a90f-863aab25bea0',
  //     title: 'CSGO Roll',
  //     description: 'Wager CSGO Roll',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'f2e9b508-abd5-4d87-bed5-f813519c5a6e',
  //   },
  //   update: {
  //     id: 'd54a2cfb-d5f8-4b5a-a90f-863aab25bea0',
  //     title: 'CSGO Roll',
  //     description: 'Wager CSGO Roll',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'f2e9b508-abd5-4d87-bed5-f813519c5a6e',
  //   },
  // });

  // AUTO WAGER - Thrill
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'a39dee94-25b3-4c2e-8467-45320fede378' },
  //   create: {
  //     id: 'a39dee94-25b3-4c2e-8467-45320fede378',
  //     title: 'Thrill',
  //     description: 'Wager Thrill',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'b3ec2cf4-0bb4-40f2-8ab7-c0f3ba85682a',
  //   },
  //   update: {
  //     id: 'a39dee94-25b3-4c2e-8467-45320fede378',
  //     title: 'Thrill',
  //     description: 'Wager Thrill',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'b3ec2cf4-0bb4-40f2-8ab7-c0f3ba85682a',
  //   },
  // });

  // MANUAL WAGER - Thrill
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '2b25cd87-7d60-47c3-b2a7-1da8281d322d' },
  //   create: {
  //     id: '2b25cd87-7d60-47c3-b2a7-1da8281d322d',
  //     title: 'Thrill',
  //     description: 'Wager Thrill',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'b3ec2cf4-0bb4-40f2-8ab7-c0f3ba85682a',
  //   },
  //   update: {
  //     id: '2b25cd87-7d60-47c3-b2a7-1da8281d322d',
  //     title: 'Thrill',
  //     description: 'Wager Thrill',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'b3ec2cf4-0bb4-40f2-8ab7-c0f3ba85682a',
  //   },
  // });

  // AUTO WAGER - Yeet
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'a39dee94-25b3-4c2e-8467-45320fede378' },
  //   create: {
  //     id: 'a39dee94-25b3-4c2e-8467-45320fede378',
  //     title: 'Yeet',
  //     description: 'Wager Yeet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'f109c2c7-ddcf-46c8-a9e8-1af69a7b6e80',
  //   },
  //   update: {
  //     id: 'a39dee94-25b3-4c2e-8467-45320fede378',
  //     title: 'Yeet',
  //     description: 'Wager Yeet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'f109c2c7-ddcf-46c8-a9e8-1af69a7b6e80',
  //   },
  // });

  // MANUAL WAGER - Yeet
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'c32ba25a-bc2d-41b3-a0c5-a3e03cd230d4' },
  //   create: {
  //     id: 'c32ba25a-bc2d-41b3-a0c5-a3e03cd230d4',
  //     title: 'Yeet',
  //     description: 'Wager Yeet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'f109c2c7-ddcf-46c8-a9e8-1af69a7b6e80',
  //   },
  //   update: {
  //     id: 'c32ba25a-bc2d-41b3-a0c5-a3e03cd230d4',
  //     title: 'Yeet',
  //     description: 'Wager Yeet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'f109c2c7-ddcf-46c8-a9e8-1af69a7b6e80',
  //   },
  // });

  // AUTO WAGER - Goated
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '558942f1-0c01-4cb5-a4f0-9631961ebf07' },
  //   create: {
  //     id: '558942f1-0c01-4cb5-a4f0-9631961ebf07',
  //     title: 'Goated',
  //     description: 'Wager Goated',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'c1f5777b-d7a5-4fae-a73a-7af9f8e4e92a',
  //   },
  //   update: {
  //     id: '558942f1-0c01-4cb5-a4f0-9631961ebf07',
  //     title: 'Goated',
  //     description: 'Wager Goated',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: 'c1f5777b-d7a5-4fae-a73a-7af9f8e4e92a',
  //   },
  // });

  // MANUAL WAGER - Goated
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '13f21aa0-1f55-45b0-b841-72e4b4851038' },
  //   create: {
  //     id: '13f21aa0-1f55-45b0-b841-72e4b4851038',
  //     title: 'Goated',
  //     description: 'Wager Goated',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'c1f5777b-d7a5-4fae-a73a-7af9f8e4e92a',
  //   },
  //   update: {
  //     id: '13f21aa0-1f55-45b0-b841-72e4b4851038',
  //     title: 'Goated',
  //     description: 'Wager Goated',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: 'c1f5777b-d7a5-4fae-a73a-7af9f8e4e92a',
  //   },
  // });

  // AUTO WAGER - 500 Casino
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '8e13b01b-02d0-4fbd-98bb-410dc8307a89' },
  //   create: {
  //     id: '8e13b01b-02d0-4fbd-98bb-410dc8307a89',
  //     title: '500 Casino',
  //     description: 'Wager 500 Casino',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '7766f0c5-1064-4f3a-8e96-7f29468d0423',
  //   },
  //   update: {
  //     id: '8e13b01b-02d0-4fbd-98bb-410dc8307a89',
  //     title: '500 Casino',
  //     description: 'Wager 500 Casino',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '7766f0c5-1064-4f3a-8e96-7f29468d0423',
  //   },
  // });

  // MANUAL WAGER - 500 Casino
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '10a1920b-ef40-441c-ae35-8032d9a535b3' },
  //   create: {
  //     id: '10a1920b-ef40-441c-ae35-8032d9a535b3',
  //     title: '500 Casino',
  //     description: 'Wager 500 Casino',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '7766f0c5-1064-4f3a-8e96-7f29468d0423',
  //   },
  //   update: {
  //     id: '10a1920b-ef40-441c-ae35-8032d9a535b3',
  //     title: '500 Casino',
  //     description: 'Wager 500 Casino',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '7766f0c5-1064-4f3a-8e96-7f29468d0423',
  //   },
  // });

  // AUTO WAGER - Monkey Tilt
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'ee54ed0c-b758-4f97-864a-ac82cfdbe088' },
  //   create: {
  //     id: 'ee54ed0c-b758-4f97-864a-ac82cfdbe088',
  //     title: 'Monkey Tilt',
  //     description: 'Wager Monkey Tilt',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '727c5489-0574-4da3-a070-2125d828610b',
  //   },
  //   update: {
  //     id: 'ee54ed0c-b758-4f97-864a-ac82cfdbe088',
  //     title: 'Monkey Tilt',
  //     description: 'Wager Monkey Tilt',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '727c5489-0574-4da3-a070-2125d828610b',
  //   },
  // });

  // MANUAL WAGER - Monkey Tilt
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '0e8644f7-5e4b-44ec-a137-932cc52741fc' },
  //   create: {
  //     id: '0e8644f7-5e4b-44ec-a137-932cc52741fc',
  //     title: 'Monkey Tilt',
  //     description: 'Wager Monkey Tilt',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '727c5489-0574-4da3-a070-2125d828610b',
  //   },
  //   update: {
  //     id: '0e8644f7-5e4b-44ec-a137-932cc52741fc',
  //     title: 'Monkey Tilt',
  //     description: 'Wager Monkey Tilt',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '727c5489-0574-4da3-a070-2125d828610b',
  //   },
  // });

  // AUTO WAGER - BlockBet
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'd2f021ba-e29b-48ba-848c-05bdbfb43d1e' },
  //   create: {
  //     id: 'd2f021ba-e29b-48ba-848c-05bdbfb43d1e',
  //     title: 'BlockBet',
  //     description: 'Wager BlockBet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '1edb8fab-7a80-4b58-bf62-44703a4d2fb8',
  //   },
  //   update: {
  //     id: 'd2f021ba-e29b-48ba-848c-05bdbfb43d1e',
  //     title: 'BlockBet',
  //     description: 'Wager BlockBet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '1edb8fab-7a80-4b58-bf62-44703a4d2fb8',
  //   },
  // });

  // MANUAL WAGER - BlockBet
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '9ee2916f-5c00-4538-970e-7e05f2d14c2a' },
  //   create: {
  //     id: '9ee2916f-5c00-4538-970e-7e05f2d14c2a',
  //     title: 'BlockBet',
  //     description: 'Wager BlockBet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '1edb8fab-7a80-4b58-bf62-44703a4d2fb8',
  //   },
  //   update: {
  //     id: '9ee2916f-5c00-4538-970e-7e05f2d14c2a',
  //     title: 'BlockBet',
  //     description: 'Wager BlockBet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '1edb8fab-7a80-4b58-bf62-44703a4d2fb8',
  //   },
  // });

  // AUTO WAGER - Jackpot.bet
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'c4d1bfb8-6585-4053-a0fd-577f6239b3f0' },
  //   create: {
  //     id: 'c4d1bfb8-6585-4053-a0fd-577f6239b3f0',
  //     title: 'Jackpot.bet',
  //     description: 'Wager Jackpot.bet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '17b5871f-1266-4f87-9497-11da9d19653f',
  //   },
  //   update: {
  //     id: 'c4d1bfb8-6585-4053-a0fd-577f6239b3f0',
  //     title: 'Jackpot.bet',
  //     description: 'Wager Jackpot.bet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '17b5871f-1266-4f87-9497-11da9d19653f',
  //   },
  // });

  // MANUAL WAGER - Jackpot.bet
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '4958abc0-4aab-4551-a9c3-e0ef3ed4f2fe' },
  //   create: {
  //     id: '4958abc0-4aab-4551-a9c3-e0ef3ed4f2fe',
  //     title: 'Jackpot.bet',
  //     description: 'Wager Jackpot.bet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '17b5871f-1266-4f87-9497-11da9d19653f',
  //   },
  //   update: {
  //     id: '4958abc0-4aab-4551-a9c3-e0ef3ed4f2fe',
  //     title: 'Jackpot.bet',
  //     description: 'Wager Jackpot.bet',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '17b5871f-1266-4f87-9497-11da9d19653f',
  //   },
  // });

  // AUTO WAGER - Gamba
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: '947a7271-b122-48f3-a2fb-64835f4b33b3' },
  //   create: {
  //     id: '947a7271-b122-48f3-a2fb-64835f4b33b3',
  //     title: 'Gamba',
  //     description: 'Wager Gamba',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '0ea5c454-2009-404c-8217-21556a95792f',
  //   },
  //   update: {
  //     id: '947a7271-b122-48f3-a2fb-64835f4b33b3',
  //     title: 'Gamba',
  //     description: 'Wager Gamba',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.AUTO,
  //     providerId: '0ea5c454-2009-404c-8217-21556a95792f',
  //   },
  // });

  // MANUAL WAGER - Gamba
  // await prisma.challengeTemplate.upsert({
  //   select: { id: true },
  //   where: { id: 'b1652ad5-4003-4b48-9b0c-07af4be224ec' },
  //   create: {
  //     id: 'b1652ad5-4003-4b48-9b0c-07af4be224ec',
  //     title: 'Gamba',
  //     description: 'Wager Gamba',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '0ea5c454-2009-404c-8217-21556a95792f',
  //   },
  //   update: {
  //     id: 'b1652ad5-4003-4b48-9b0c-07af4be224ec',
  //     title: 'Gamba',
  //     description: 'Wager Gamba',
  //     type: ChallengeType.WAGER,
  //     serviceType: WalletType.STREAMER,
  //     checkType: CheckType.MANUAL,
  //     providerId: '0ea5c454-2009-404c-8217-21556a95792f',
  //   },
  // });
}
