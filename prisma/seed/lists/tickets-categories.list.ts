import { ConfigService } from '../../../libs/common/src';
import { SupportTicketCategoryDefault } from '../../../libs/common/src/prisma/.generated/client';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';

export async function upsertTicketsCategories(prisma: PrismaTransaction, config: ConfigService) {
  await prisma.supportTicketCategory.upsert({
    select: { id: true },
    where: { default: SupportTicketCategoryDefault.SUPPORT },
    create: {
      name: 'Support',
      default: SupportTicketCategoryDefault.SUPPORT,
    },
    update: {
      name: 'Support',
      default: SupportTicketCategoryDefault.SUPPORT,
    },
  });

  await prisma.supportTicketCategory.upsert({
    select: { id: true },
    where: { default: SupportTicketCategoryDefault.REWARD },
    create: {
      name: 'Reward',
      default: SupportTicketCategoryDefault.REWARD,
    },
    update: {
      name: 'Reward',
      default: SupportTicketCategoryDefault.REWARD,
    },
  });
}
