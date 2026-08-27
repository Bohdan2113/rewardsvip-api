import { ConfigService } from '../../../libs/common/src';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';

export async function upsertWatchLevels(prisma: PrismaTransaction, config: ConfigService) {
  await prisma.liveStreamLevel.createMany({
    skipDuplicates: true,
    data: [
      { level: 1, points: 0 },
      { level: 2, points: 10 },
      { level: 3, points: 20 },
      { level: 4, points: 50 },
      { level: 5, points: 100 },
      { level: 6, points: 250 },
      { level: 7, points: 500 },
      { level: 8, points: 1000 },
      { level: 9, points: 2000 },
      { level: 10, points: 5000 },
    ],
  });
}
