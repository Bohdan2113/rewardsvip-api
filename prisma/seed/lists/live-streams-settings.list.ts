import { ConfigService } from '../../../libs/common/src';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';

export async function upsertLiveStreamsSettings(prisma: PrismaTransaction, config: ConfigService) {
  const settings = await prisma.liveStreamSettings.count({ where: { creatorId: null } });

  if (!settings) {
    await prisma.liveStreamSettings.createMany({ data: { creatorId: null } });
  }
}
