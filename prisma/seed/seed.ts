// SENTRY
import '../../src/sentry';

import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { upsertLiveStreamsLeaderboards } from 'prisma/seed/lists/live-streams-leaderboards.list';
import { upsertLiveStreamsSettings } from 'prisma/seed/lists/live-streams-settings.list';
import { ConfigService } from '../../libs/common/src';
import { PrismaModule, PrismaService } from '../../libs/common/src/prisma';
import { upsertAchivements } from './lists/achievements.list';
import { upsertCasinosProviders } from './lists/casinos-providers.list';
import { upsertChallengesProviders } from './lists/challenges-providers.list';
import { upsertChallengesTemplates } from './lists/challenges-templates.list';
import { upsertLevels } from './lists/levels.list';
import { upsertWatchLevels } from './lists/watch-levels.list';
import { upsertProductsCategories } from './lists/products-categories.list';
import { upsertStores } from './lists/stores.list';
import { upsertTicketsCategories } from './lists/tickets-categories.list';
import { upsertUsers } from './lists/users.list';
import { upsertWallets } from './lists/wallets.list';

async function executeSeeds() {
  const context = await NestFactory.createApplicationContext(PrismaModule.forSeed(), { bufferLogs: true });
  await context.useLogger(context.get(Logger));

  const prisma = context.get<PrismaService>(PrismaService);
  const config = context.get<ConfigService>(ConfigService);

  try {
    if (config.isProduction() && !config.get('SEED_ENABLED')) {
      context.get(Logger).warn('Production seed skipped.');
      return;
    }

    await prisma.$.$transaction(
      async (tx) => {
        await upsertLevels(tx, config);
        await upsertWatchLevels(tx, config);
        await upsertUsers(tx, config);
        await upsertStores(tx, config);
        await upsertWallets(tx, config);
        await upsertAchivements(tx, config);
        await upsertCasinosProviders(tx, config);
        await upsertTicketsCategories(tx, config);
        await upsertProductsCategories(tx, config);
        await upsertChallengesProviders(tx, config);
        await upsertChallengesTemplates(tx, config);
        await upsertLiveStreamsSettings(tx, config);
        await upsertLiveStreamsLeaderboards(tx, config);
      },
      { maxWait: 10_000, timeout: 30_000 },
    );
  } catch (error) {
    context.get(Logger).error(error);
    process.exit(1);
  } finally {
    await context.close();
    process.exit(0);
  }
}

executeSeeds();
