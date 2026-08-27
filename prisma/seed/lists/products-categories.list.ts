import { ConfigService } from '../../../libs/common/src';
import { StoreCategoryDefault } from '../../../libs/common/src/prisma/.generated/client';
import { PrismaTransaction } from '../../../libs/common/src/prisma/prisma.types';

export async function upsertProductsCategories(prisma: PrismaTransaction, config: ConfigService) {
  await prisma.storeCategory.upsert({
    select: { id: true },
    where: { default: StoreCategoryDefault.CAPS },
    create: {
      name: 'Caps',
      slug: 'caps',
      default: StoreCategoryDefault.CAPS,
    },
    update: {
      name: 'Caps',
      slug: 'caps',
      default: StoreCategoryDefault.CAPS,
    },
  });

  await prisma.storeCategory.upsert({
    select: { id: true },
    where: { default: StoreCategoryDefault.CLOTHES },
    create: {
      name: 'Clothes',
      slug: 'clothes',
      default: StoreCategoryDefault.CLOTHES,
    },
    update: {
      name: 'Clothes',
      slug: 'clothes',
      default: StoreCategoryDefault.CLOTHES,
    },
  });

  await prisma.storeCategory.upsert({
    select: { id: true },
    where: { default: StoreCategoryDefault.PROMOCODES },
    create: {
      name: 'Promocodes',
      slug: 'promocodes',
      default: StoreCategoryDefault.PROMOCODES,
    },
    update: {
      name: 'Promocodes',
      slug: 'promocodes',
      default: StoreCategoryDefault.PROMOCODES,
    },
  });
}
