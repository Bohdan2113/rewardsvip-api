import { ConfigService } from '../../../libs/common/src';
import { WalletType } from '../../../libs/common/src/prisma/.generated/client';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';

export async function upsertWallets(prisma: PrismaTransaction, config: ConfigService) {
  await prisma.wallet.upsert({
    select: { id: true },
    where: { id: '3a16ff9a-35e9-452d-99ec-7e67a9bfeec6' },
    create: {
      id: '3a16ff9a-35e9-452d-99ec-7e67a9bfeec6',
      userId: '143fe6ac-c505-4a85-a055-e02665f0fce3',
      storeId: 'fc40ac64-72cb-401c-815e-a66409ed8084',
      type: WalletType.GENERAL,
      balance: 0,
    },
    update: {
      userId: '143fe6ac-c505-4a85-a055-e02665f0fce3',
      storeId: 'fc40ac64-72cb-401c-815e-a66409ed8084',
      type: WalletType.GENERAL,
    },
  });

  await prisma.wallet.upsert({
    select: { id: true },
    where: { id: '37112b9e-0596-49b2-b8fe-b612c553446f' },
    create: {
      id: '37112b9e-0596-49b2-b8fe-b612c553446f',
      userId: '143fe6ac-c505-4a85-a055-e02665f0fce3',
      storeId: '7746a05c-b194-4bb0-93cf-39fac4bec6b7',
      type: WalletType.USD,
      balance: 0,
    },
    update: {
      userId: '143fe6ac-c505-4a85-a055-e02665f0fce3',
      storeId: '7746a05c-b194-4bb0-93cf-39fac4bec6b7',
      type: WalletType.USD,
    },
  });
}
