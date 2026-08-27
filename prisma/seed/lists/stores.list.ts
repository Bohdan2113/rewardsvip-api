import { ConfigService } from '../../../libs/common/src';
import { StoreStatus, WalletType } from '../../../libs/common/src/prisma/.generated/client';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';

export async function upsertStores(prisma: PrismaTransaction, config: ConfigService) {
  await prisma.store.upsert({
    select: { id: true },
    where: { id: 'fc40ac64-72cb-401c-815e-a66409ed8084' },
    create: {
      id: 'fc40ac64-72cb-401c-815e-a66409ed8084',
      description: 'Main store',
      type: WalletType.GENERAL,
      slug: WalletType.GENERAL.toLowerCase(),
      status: StoreStatus.ACTIVE,
    },
    update: {
      description: 'Main store',
      type: WalletType.GENERAL,
      slug: WalletType.GENERAL.toLowerCase(),
      status: StoreStatus.ACTIVE,
    },
  });

  await prisma.store.upsert({
    select: { id: true },
    where: { id: '7746a05c-b194-4bb0-93cf-39fac4bec6b7' },
    create: {
      id: '7746a05c-b194-4bb0-93cf-39fac4bec6b7',
      description: 'Main usd store',
      type: WalletType.USD,
      slug: WalletType.USD.toLowerCase(),
      status: StoreStatus.ACTIVE,
    },
    update: {
      description: 'Main usd store',
      type: WalletType.USD,
      slug: WalletType.USD.toLowerCase(),
      status: StoreStatus.ACTIVE,
    },
  });
}
