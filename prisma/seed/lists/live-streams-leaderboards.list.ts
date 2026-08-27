import { DateTime } from 'luxon';
import { ConfigService } from '../../../libs/common/src';
import { LiveStreamLeaderboardPeriod } from '../../../libs/common/src/prisma/.generated/client';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';

export async function upsertLiveStreamsLeaderboards(prisma: PrismaTransaction, config: ConfigService) {
  await prisma.liveStreamLeaderboard.upsert({
    select: { id: true },
    where: { id: '599573eb-e17b-427b-9468-821f90dcb678' },
    update: { id: '599573eb-e17b-427b-9468-821f90dcb678' },
    create: {
      id: '599573eb-e17b-427b-9468-821f90dcb678',
      name: 'Daily',

      positionsTotalCount: 10,
      positionsTopCash: 1000,
      positionsSummaryCash: 1369,
      isPrimary: false,
      autoRecreate: true,
      period: LiveStreamLeaderboardPeriod.DAILY,

      startedAt: DateTime.now().startOf('day').toJSDate(),
      endedAt: DateTime.now().endOf('day').toJSDate(),

      prizes: {
        createMany: {
          data: [
            { order: 1, cash: 1000 },
            { order: 2, cash: 9 },
            { order: 3, cash: 80 },
            { order: 4, cash: 70 },
            { order: 5, cash: 60 },
            { order: 6, cash: 50 },
            { order: 7, cash: 40 },
            { order: 8, cash: 30 },
            { order: 9, cash: 20 },
            { order: 10, cash: 10 },
          ],
        },
      },
    },
  });

  await prisma.liveStreamLeaderboard.upsert({
    select: { id: true },
    where: { id: '668e9799-d056-40f3-a0d2-7c674020dde1' },
    update: { id: '668e9799-d056-40f3-a0d2-7c674020dde1' },
    create: {
      id: '668e9799-d056-40f3-a0d2-7c674020dde1',
      name: 'Weekly',

      positionsTotalCount: 10,
      positionsTopCash: 100,
      positionsSummaryCash: 550,
      isPrimary: false,
      autoRecreate: true,
      period: LiveStreamLeaderboardPeriod.WEEKLY,

      startedAt: DateTime.now().startOf('week').toJSDate(),
      endedAt: DateTime.now().endOf('week').toJSDate(),

      prizes: {
        createMany: {
          data: [
            { order: 1, cash: 100 },
            { order: 2, cash: 90 },
            { order: 3, cash: 80 },
            { order: 4, cash: 70 },
            { order: 5, cash: 60 },
            { order: 6, cash: 50 },
            { order: 7, cash: 40 },
            { order: 8, cash: 30 },
            { order: 9, cash: 20 },
            { order: 10, cash: 10 },
          ],
        },
      },
    },
  });

  await prisma.liveStreamLeaderboard.upsert({
    select: { id: true },
    where: { id: '2a7b4aa2-f9c7-4356-9db9-e77d53fa4bee' },
    update: { id: '2a7b4aa2-f9c7-4356-9db9-e77d53fa4bee' },
    create: {
      id: '2a7b4aa2-f9c7-4356-9db9-e77d53fa4bee',
      name: 'Monthly',

      positionsTotalCount: 10,
      positionsTopCash: 1000,
      positionsSummaryCash: 5500,
      isPrimary: false,
      autoRecreate: true,
      period: LiveStreamLeaderboardPeriod.MONTHLY,

      startedAt: DateTime.now().startOf('month').toJSDate(),
      endedAt: DateTime.now().endOf('month').toJSDate(),

      prizes: {
        createMany: {
          data: [
            { order: 1, cash: 1000 },
            { order: 2, cash: 900 },
            { order: 3, cash: 800 },
            { order: 4, cash: 700 },
            { order: 5, cash: 600 },
            { order: 6, cash: 500 },
            { order: 7, cash: 400 },
            { order: 8, cash: 300 },
            { order: 9, cash: 200 },
            { order: 10, cash: 100 },
          ],
        },
      },
    },
  });
}
