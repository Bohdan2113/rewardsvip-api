import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { Prisma } from '../../../libs/common/src/prisma/.generated/client';
import { TICKETS_TOTAL_COUNT } from '../../../libs/common/src/shared/consts/tickets.consts';

@Injectable()
export class LootboxesCommonService {
  constructor(private readonly prisma: PrismaService) {}

  public calculateTicketsDistribution(
    items: Pick<Prisma.LootboxItemModel, 'odds' | 'storeProductId'>[],
  ): Prisma.LootboxItemCreateManyIdentityInput[] {
    return items
      .toSorted((one, two) => (one.storeProductId > two.storeProductId ? 1 : -1))
      .map<Prisma.LootboxItemCreateManyIdentityInput>((item, index, items) => {
        const startOdds = Prisma.Decimal.sum(...items.slice(0, index + 0).map((i) => i.odds), 0);
        const endOdds = Prisma.Decimal.sum(...items.slice(0, index + 1).map((i) => i.odds), 0);

        return {
          odds: item.odds,
          storeProductId: item.storeProductId,
          ticketsStart: startOdds.mul(TICKETS_TOTAL_COUNT).ceil().toNumber(),
          ticketsEnd: endOdds.mul(TICKETS_TOTAL_COUNT).floor().toNumber(),
        };
      });
  }
}
