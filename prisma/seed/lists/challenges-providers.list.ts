import { ConfigService } from '../../../libs/common/src';
import { ChallengeType, CheckType } from '../../../libs/common/src/prisma/.generated/client';
import { ProviderEnum } from '../../../libs/common/src/prisma/.generated/enums';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';

export async function upsertChallengesProviders(prisma: PrismaTransaction, config: ConfigService) {
  await prisma.challengeProvider.upsert({
    select: { id: true },
    where: { id: 'd8e703d1-9d73-41ed-a396-f6e81b314583' },
    create: {
      id: 'd8e703d1-9d73-41ed-a396-f6e81b314583',
      name: ProviderEnum.KICK,
      supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
      actionSupportedTypes: [ChallengeType.TIME_BASED],
    },
    update: {
      id: 'd8e703d1-9d73-41ed-a396-f6e81b314583',
      name: ProviderEnum.KICK,
      supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
      actionSupportedTypes: [ChallengeType.TIME_BASED],
    },
  });
  await prisma.challengeProvider.upsert({
    select: { id: true },
    where: { id: 'f6dde1db-2028-48b0-b10e-4145c170f1e4' },
    create: {
      id: 'f6dde1db-2028-48b0-b10e-4145c170f1e4',
      name: ProviderEnum.TWITCH,
      supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
      actionSupportedTypes: [ChallengeType.TIME_BASED],
    },
    update: {
      id: 'f6dde1db-2028-48b0-b10e-4145c170f1e4',
      name: ProviderEnum.TWITCH,
      supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
      actionSupportedTypes: [ChallengeType.TIME_BASED],
    },
  });
  await prisma.challengeProvider.upsert({
    select: { id: true },
    where: { id: 'd662c69a-3e4a-42aa-aabe-cee032fb8e22' },
    create: {
      id: 'd662c69a-3e4a-42aa-aabe-cee032fb8e22',
      name: ProviderEnum.DISCORD,
      supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
      actionSupportedTypes: [ChallengeType.SUBSCRIBE],
    },
    update: {
      id: 'd662c69a-3e4a-42aa-aabe-cee032fb8e22',
      name: ProviderEnum.DISCORD,
      supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
      actionSupportedTypes: [ChallengeType.SUBSCRIBE],
    },
  });
  await prisma.challengeProvider.upsert({
    select: { id: true },
    where: { id: '5b457372-68ac-4c92-bfef-ce5fd80a19e7' },
    create: {
      id: '5b457372-68ac-4c92-bfef-ce5fd80a19e7',
      name: ProviderEnum.OTHER,
      supportedTypesOfChecks: [CheckType.MANUAL],
      actionSupportedTypes: [ChallengeType.ARBITRARY],
    },
    update: {
      id: '5b457372-68ac-4c92-bfef-ce5fd80a19e7',
      name: ProviderEnum.OTHER,
      supportedTypesOfChecks: [CheckType.MANUAL],
      actionSupportedTypes: [ChallengeType.ARBITRARY],
    },
  });
  await prisma.challengeProvider.upsert({
    select: { id: true },
    where: { id: '90f8e532-b46e-4cb6-80f1-3d42cdcd8ab2' },
    create: {
      id: '90f8e532-b46e-4cb6-80f1-3d42cdcd8ab2',
      name: ProviderEnum.LOCAL,
      supportedTypesOfChecks: [CheckType.AUTO],
      actionSupportedTypes: [ChallengeType.LOGIN, ChallengeType.PROFILE, ChallengeType.LEVEL],
    },
    update: {
      id: '90f8e532-b46e-4cb6-80f1-3d42cdcd8ab2',
      name: ProviderEnum.LOCAL,
      supportedTypesOfChecks: [CheckType.AUTO],
      actionSupportedTypes: [ChallengeType.LOGIN, ChallengeType.PROFILE, ChallengeType.LEVEL],
    },
  });
  // CASINOS
  await prisma.challengeProvider.upsert({
    select: { id: true },
    where: { id: 'e98a58d6-6d7d-44f5-ba5b-122d606a6143' },
    create: {
      id: 'e98a58d6-6d7d-44f5-ba5b-122d606a6143',
      name: ProviderEnum.LUXDROP,
      supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
      actionSupportedTypes: [ChallengeType.WAGER],
      casinoProviderId: '79680bfd-9f54-4cd9-a960-99a922781b8f',
    },
    update: {
      id: 'e98a58d6-6d7d-44f5-ba5b-122d606a6143',
      name: ProviderEnum.LUXDROP,
      supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
      actionSupportedTypes: [ChallengeType.WAGER],
      casinoProviderId: '79680bfd-9f54-4cd9-a960-99a922781b8f',
    },
  });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '092b82a4-f23a-408d-ba57-11515a9c43d0' },
  //   create: {
  //     id: '092b82a4-f23a-408d-ba57-11515a9c43d0',
  //     name: ProviderEnum.PACKDRAW,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'e709b2f6-2abf-422f-9725-c033936eeede',
  //   },
  //   update: {
  //     id: '092b82a4-f23a-408d-ba57-11515a9c43d0',
  //     name: ProviderEnum.PACKDRAW,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'e709b2f6-2abf-422f-9725-c033936eeede',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'a7a5524d-20aa-405c-9199-a3203eb01a2c' },
  //   create: {
  //     id: 'a7a5524d-20aa-405c-9199-a3203eb01a2c',
  //     name: ProviderEnum.OPDUEL,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'e651f859-8980-424f-8022-601e0faea85f',
  //   },
  //   update: {
  //     id: 'a7a5524d-20aa-405c-9199-a3203eb01a2c',
  //     name: ProviderEnum.OPDUEL,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'e651f859-8980-424f-8022-601e0faea85f',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '08b0f445-e4da-4e80-83c2-c96f60b0e2b2' },
  //   create: {
  //     id: '08b0f445-e4da-4e80-83c2-c96f60b0e2b2',
  //     name: ProviderEnum.GAMDOM,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '482d1c3f-5b8c-4c43-a6d0-0b1e6aacbd08',
  //   },
  //   update: {
  //     id: '08b0f445-e4da-4e80-83c2-c96f60b0e2b2',
  //     name: ProviderEnum.GAMDOM,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '482d1c3f-5b8c-4c43-a6d0-0b1e6aacbd08',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '16ddf3a8-dac7-4aca-a7d7-cce65ac8643c' },
  //   create: {
  //     id: '16ddf3a8-dac7-4aca-a7d7-cce65ac8643c',
  //     name: ProviderEnum.LOOTBOX,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'a54bf266-fd5b-4dff-bd36-20456a58e4b6',
  //   },
  //   update: {
  //     id: '16ddf3a8-dac7-4aca-a7d7-cce65ac8643c',
  //     name: ProviderEnum.LOOTBOX,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'a54bf266-fd5b-4dff-bd36-20456a58e4b6',
  //   },
  // });
  await prisma.challengeProvider.upsert({
    select: { id: true },
    where: { id: '1c4e6ddc-d6c9-4e58-a808-2b22b476a310' },
    create: {
      id: '1c4e6ddc-d6c9-4e58-a808-2b22b476a310',
      name: ProviderEnum.SHUFFLE,
      supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
      actionSupportedTypes: [ChallengeType.WAGER],
      casinoProviderId: '66305331-1106-49b6-ab67-5a51e3324aef',
    },
    update: {
      id: '1c4e6ddc-d6c9-4e58-a808-2b22b476a310',
      name: ProviderEnum.SHUFFLE,
      supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
      actionSupportedTypes: [ChallengeType.WAGER],
      casinoProviderId: '66305331-1106-49b6-ab67-5a51e3324aef',
    },
  });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '1fa939ff-50d6-46e3-aa2a-2d7b471ca8c2' },
  //   create: {
  //     id: '1fa939ff-50d6-46e3-aa2a-2d7b471ca8c2',
  //     name: ProviderEnum.FLAGMAN,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'dc26ac16-6643-4ad0-8c2c-1bd68b03710a',
  //   },
  //   update: {
  //     id: '1fa939ff-50d6-46e3-aa2a-2d7b471ca8c2',
  //     name: ProviderEnum.FLAGMAN,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'dc26ac16-6643-4ad0-8c2c-1bd68b03710a',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '0ac4bbdc-ff93-4809-a036-b9982e6eb69b' },
  //   create: {
  //     id: '0ac4bbdc-ff93-4809-a036-b9982e6eb69b',
  //     name: ProviderEnum.STAKE_US,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '6b6ab356-66fb-4680-b5fd-a7039c4afc0a',
  //   },
  //   update: {
  //     id: '0ac4bbdc-ff93-4809-a036-b9982e6eb69b',
  //     name: ProviderEnum.STAKE_US,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '6b6ab356-66fb-4680-b5fd-a7039c4afc0a',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '129ac21b-1832-4fd6-8706-bd1ea41abede' },
  //   create: {
  //     id: '129ac21b-1832-4fd6-8706-bd1ea41abede',
  //     name: ProviderEnum.VAVADA,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '1a4b9997-c688-4e01-9722-78e1da8cb83f',
  //   },
  //   update: {
  //     id: '129ac21b-1832-4fd6-8706-bd1ea41abede',
  //     name: ProviderEnum.VAVADA,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '1a4b9997-c688-4e01-9722-78e1da8cb83f',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'c1061239-21ca-49cd-8f11-ce14c2a3e61a' },
  //   create: {
  //     id: 'c1061239-21ca-49cd-8f11-ce14c2a3e61a',
  //     name: ProviderEnum.ROOBET,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '79626ee9-908d-4aae-b9b4-6010184110a4',
  //   },
  //   update: {
  //     id: 'c1061239-21ca-49cd-8f11-ce14c2a3e61a',
  //     name: ProviderEnum.ROOBET,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '79626ee9-908d-4aae-b9b4-6010184110a4',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'a59f35fc-11fc-402b-a2d8-5f2ec9347ef0' },
  //   create: {
  //     id: 'a59f35fc-11fc-402b-a2d8-5f2ec9347ef0',
  //     name: ProviderEnum.ROLLBIT,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '3c36ff1d-4988-4268-8a2b-909886b5e110',
  //   },
  //   update: {
  //     id: 'a59f35fc-11fc-402b-a2d8-5f2ec9347ef0',
  //     name: ProviderEnum.ROLLBIT,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '3c36ff1d-4988-4268-8a2b-909886b5e110',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '525958e9-c4c0-4c83-95f6-0ca54961c95a' },
  //   create: {
  //     id: '525958e9-c4c0-4c83-95f6-0ca54961c95a',
  //     name: ProviderEnum.BC_GAME,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'd38916fc-39c4-421a-b7de-711a53b43d09',
  //   },
  //   update: {
  //     id: '525958e9-c4c0-4c83-95f6-0ca54961c95a',
  //     name: ProviderEnum.BC_GAME,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'd38916fc-39c4-421a-b7de-711a53b43d09',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '6692e984-1f09-436d-9ade-e21f3092c047' },
  //   create: {
  //     id: '6692e984-1f09-436d-9ade-e21f3092c047',
  //     name: ProviderEnum.RAINBET,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '8c2306b3-34f2-4d21-b692-be948fcbc201',
  //   },
  //   update: {
  //     id: '6692e984-1f09-436d-9ade-e21f3092c047',
  //     name: ProviderEnum.RAINBET,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '8c2306b3-34f2-4d21-b692-be948fcbc201',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '7a46a497-1f7a-4e4c-9c46-8001c1e64e61' },
  //   create: {
  //     id: '7a46a497-1f7a-4e4c-9c46-8001c1e64e61',
  //     name: ProviderEnum.CHIPS,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '3f1e4824-2eea-4d10-a313-06da4411ff29',
  //   },
  //   update: {
  //     id: '7a46a497-1f7a-4e4c-9c46-8001c1e64e61',
  //     name: ProviderEnum.CHIPS,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '3f1e4824-2eea-4d10-a313-06da4411ff29',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'b3ec2cf4-0bb4-40f2-8ab7-c0f3ba85682a' },
  //   create: {
  //     id: 'b3ec2cf4-0bb4-40f2-8ab7-c0f3ba85682a',
  //     name: ProviderEnum.THRILL,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '43d2516c-e2ba-417a-9df8-69fa2f2022fb',
  //   },
  //   update: {
  //     id: 'b3ec2cf4-0bb4-40f2-8ab7-c0f3ba85682a',
  //     name: ProviderEnum.THRILL,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '43d2516c-e2ba-417a-9df8-69fa2f2022fb',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'f109c2c7-ddcf-46c8-a9e8-1af69a7b6e80' },
  //   create: {
  //     id: 'f109c2c7-ddcf-46c8-a9e8-1af69a7b6e80',
  //     name: ProviderEnum.YEET,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '27973d47-48bc-495b-83ea-507b38c2b1bf',
  //   },
  //   update: {
  //     id: 'f109c2c7-ddcf-46c8-a9e8-1af69a7b6e80',
  //     name: ProviderEnum.YEET,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '27973d47-48bc-495b-83ea-507b38c2b1bf',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'c1f5777b-d7a5-4fae-a73a-7af9f8e4e92a' },
  //   create: {
  //     id: 'c1f5777b-d7a5-4fae-a73a-7af9f8e4e92a',
  //     name: ProviderEnum.GOATED,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '6e8fed29-03d0-4d14-b47b-25bc1eec61f9',
  //   },
  //   update: {
  //     id: 'c1f5777b-d7a5-4fae-a73a-7af9f8e4e92a',
  //     name: ProviderEnum.GOATED,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '6e8fed29-03d0-4d14-b47b-25bc1eec61f9',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '7766f0c5-1064-4f3a-8e96-7f29468d0423' },
  //   create: {
  //     id: '7766f0c5-1064-4f3a-8e96-7f29468d0423',
  //     name: ProviderEnum.FIVE_HUNDRED,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'ca083076-c9da-44e0-b92c-d0121ccfbb6b',
  //   },
  //   update: {
  //     id: '7766f0c5-1064-4f3a-8e96-7f29468d0423',
  //     name: ProviderEnum.FIVE_HUNDRED,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'ca083076-c9da-44e0-b92c-d0121ccfbb6b',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '727c5489-0574-4da3-a070-2125d828610b' },
  //   create: {
  //     id: '727c5489-0574-4da3-a070-2125d828610b',
  //     name: ProviderEnum.MONKEY_TILT,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '6171f465-3597-49af-a6f0-e3823cc4a534',
  //   },
  //   update: {
  //     id: '727c5489-0574-4da3-a070-2125d828610b',
  //     name: ProviderEnum.MONKEY_TILT,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '6171f465-3597-49af-a6f0-e3823cc4a534',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '1edb8fab-7a80-4b58-bf62-44703a4d2fb8' },
  //   create: {
  //     id: '1edb8fab-7a80-4b58-bf62-44703a4d2fb8',
  //     name: ProviderEnum.BLOCKBET,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '64956791-be51-4172-a743-78bf1282e965',
  //   },
  //   update: {
  //     id: '1edb8fab-7a80-4b58-bf62-44703a4d2fb8',
  //     name: ProviderEnum.BLOCKBET,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '64956791-be51-4172-a743-78bf1282e965',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '17b5871f-1266-4f87-9497-11da9d19653f' },
  //   create: {
  //     id: '17b5871f-1266-4f87-9497-11da9d19653f',
  //     name: ProviderEnum.JACKPOT_BET,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'a98f78b4-b1ce-4ab2-a628-782dcc5eecba',
  //   },
  //   update: {
  //     id: '17b5871f-1266-4f87-9497-11da9d19653f',
  //     name: ProviderEnum.JACKPOT_BET,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'a98f78b4-b1ce-4ab2-a628-782dcc5eecba',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '0ea5c454-2009-404c-8217-21556a95792f' },
  //   create: {
  //     id: '0ea5c454-2009-404c-8217-21556a95792f',
  //     name: ProviderEnum.GAMBA,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '7536162b-85f8-4c45-9d94-f76304ffb17b',
  //   },
  //   update: {
  //     id: '0ea5c454-2009-404c-8217-21556a95792f',
  //     name: ProviderEnum.GAMBA,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '7536162b-85f8-4c45-9d94-f76304ffb17b',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '19ce12fb-f745-46f5-ad48-ebb099396c6e' },
  //   create: {
  //     id: '19ce12fb-f745-46f5-ad48-ebb099396c6e',
  //     name: ProviderEnum.CASES_GG,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'fd21bf8f-ce63-4c7f-ab16-61b8c6f164e5',
  //   },
  //   update: {
  //     id: '19ce12fb-f745-46f5-ad48-ebb099396c6e',
  //     name: ProviderEnum.CASES_GG,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'fd21bf8f-ce63-4c7f-ab16-61b8c6f164e5',
  //   },
  // });
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'f2e9b508-abd5-4d87-bed5-f813519c5a6e' },
  //   create: {
  //     id: 'f2e9b508-abd5-4d87-bed5-f813519c5a6e',
  //     name: ProviderEnum.CSGO_ROLL,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '90d9a02a-27ef-4ed7-af24-c68f4b38db92',
  //   },
  //   update: {
  //     id: 'f2e9b508-abd5-4d87-bed5-f813519c5a6e',
  //     name: ProviderEnum.CSGO_ROLL,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '90d9a02a-27ef-4ed7-af24-c68f4b38db92',
  //   },
  // });

  // // New Affiliate Leaderboard APIs (excluding GraphQL-based)
  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: '441ee9e8-66fa-49a7-b4a3-586e6bfe396d' },
  //   create: {
  //     id: '441ee9e8-66fa-49a7-b4a3-586e6bfe396d',
  //     name: ProviderEnum.CSGOBIG,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '2fe60f6a-af84-46fa-9f6d-59a1a32fc2d9',
  //   },
  //   update: {
  //     id: '441ee9e8-66fa-49a7-b4a3-586e6bfe396d',
  //     name: ProviderEnum.CSGOBIG,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '2fe60f6a-af84-46fa-9f6d-59a1a32fc2d9',
  //   },
  // });

  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'b2c3d4e5-f6a7-8901-bcde-f12345678902' },
  //   create: {
  //     id: 'b2c3d4e5-f6a7-8901-bcde-f12345678902',
  //     name: ProviderEnum.CSGOGEM,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '5592e51c-e096-40bd-93ce-72e61107a045',
  //   },
  //   update: {
  //     id: 'b2c3d4e5-f6a7-8901-bcde-f12345678902',
  //     name: ProviderEnum.CSGOGEM,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '5592e51c-e096-40bd-93ce-72e61107a045',
  //   },
  // });

  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'c3d4e5f6-a7b8-9012-cdef-123456789013' },
  //   create: {
  //     id: 'c3d4e5f6-a7b8-9012-cdef-123456789013',
  //     name: ProviderEnum.PACKRUSH,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '804298d6-9a2e-46d4-b237-ffc8c942a65e',
  //   },
  //   update: {
  //     id: 'c3d4e5f6-a7b8-9012-cdef-123456789013',
  //     name: ProviderEnum.PACKRUSH,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '804298d6-9a2e-46d4-b237-ffc8c942a65e',
  //   },
  // });

  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'd4e5f6a7-b8c9-0123-defa-234567890124' },
  //   create: {
  //     id: 'd4e5f6a7-b8c9-0123-defa-234567890124',
  //     name: ProviderEnum.BETBOLT,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'ac0dd075-93d0-4ddd-8f4a-1e52fed8dfdd',
  //   },
  //   update: {
  //     id: 'd4e5f6a7-b8c9-0123-defa-234567890124',
  //     name: ProviderEnum.BETBOLT,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'ac0dd075-93d0-4ddd-8f4a-1e52fed8dfdd',
  //   },
  // });

  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'e5f6a7b8-c9d0-1234-efab-345678901235' },
  //   create: {
  //     id: 'e5f6a7b8-c9d0-1234-efab-345678901235',
  //     name: ProviderEnum.CSGOLD,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'dd245d91-c8bd-4298-a047-6e01fd1db8e0',
  //   },
  //   update: {
  //     id: 'e5f6a7b8-c9d0-1234-efab-345678901235',
  //     name: ProviderEnum.CSGOLD,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'dd245d91-c8bd-4298-a047-6e01fd1db8e0',
  //   },
  // });

  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'f6a7b8c9-d0e1-2345-fabc-456789012346' },
  //   create: {
  //     id: 'f6a7b8c9-d0e1-2345-fabc-456789012346',
  //     name: ProviderEnum.CSBATTLE,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '0efc7ace-e7f2-480f-b601-f82b30db036b',
  //   },
  //   update: {
  //     id: 'f6a7b8c9-d0e1-2345-fabc-456789012346',
  //     name: ProviderEnum.CSBATTLE,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '0efc7ace-e7f2-480f-b601-f82b30db036b',
  //   },
  // });

  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'a7b8c9d0-e1f2-3456-abcd-567890123457' },
  //   create: {
  //     id: 'a7b8c9d0-e1f2-3456-abcd-567890123457',
  //     name: ProviderEnum.DUELGP,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'ac94cdf3-c6f1-4592-9a4f-a08235fdd8d2',
  //   },
  //   update: {
  //     id: 'a7b8c9d0-e1f2-3456-abcd-567890123457',
  //     name: ProviderEnum.DUELGP,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'ac94cdf3-c6f1-4592-9a4f-a08235fdd8d2',
  //   },
  // });

  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'b8c9d0e1-f2a3-4567-bcde-678901234568' },
  //   create: {
  //     id: 'b8c9d0e1-f2a3-4567-bcde-678901234568',
  //     name: ProviderEnum.UPGRADER,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'a1bc3198-c707-48f4-94ed-0611ee84f7e1',
  //   },
  //   update: {
  //     id: 'b8c9d0e1-f2a3-4567-bcde-678901234568',
  //     name: ProviderEnum.UPGRADER,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: 'a1bc3198-c707-48f4-94ed-0611ee84f7e1',
  //   },
  // });

  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'c9d0e1f2-a3b4-5678-cdef-789012345679' },
  //   create: {
  //     id: 'c9d0e1f2-a3b4-5678-cdef-789012345679',
  //     name: ProviderEnum.CSGOWIN,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '65e3aebc-70eb-481f-ba6a-7423f59d82b7',
  //   },
  //   update: {
  //     id: 'c9d0e1f2-a3b4-5678-cdef-789012345679',
  //     name: ProviderEnum.CSGOWIN,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '65e3aebc-70eb-481f-ba6a-7423f59d82b7',
  //   },
  // });

  // await prisma.challengeProvider.upsert({
  //   select: { id: true },
  //   where: { id: 'e1f2a3b4-c5d6-7890-efab-901234567891' },
  //   create: {
  //     id: 'e1f2a3b4-c5d6-7890-efab-901234567891',
  //     name: ProviderEnum.RAZED,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '875a2788-feac-47fe-be13-48ab77665128',
  //   },
  //   update: {
  //     id: 'e1f2a3b4-c5d6-7890-efab-901234567891',
  //     name: ProviderEnum.RAZED,
  //     supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
  //     actionSupportedTypes: [ChallengeType.WAGER],
  //     casinoProviderId: '875a2788-feac-47fe-be13-48ab77665128',
  //   },
  // });
}
