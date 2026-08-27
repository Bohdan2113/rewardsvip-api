import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { PrismaService } from '../../../../libs/common/src/prisma/prisma.service';
import { SubscriptionStatisticCreatorResponse } from './subscription-statistic.creator.response';
import { SubscriptionCreatorResponse } from './subscription.creator.response';

export class SubscriptionAdminResponse extends SubscriptionCreatorResponse {
  @ApiProperty({ type: () => SubscriptionStatisticCreatorResponse, required: true, nullable: true })
  @Expose()
  @Type(() => SubscriptionStatisticCreatorResponse)
  public readonly statistic!: SubscriptionStatisticCreatorResponse | null;

  static prismaSelect() {
    return {
      ...SubscriptionCreatorResponse.prismaSelect(),
      statistic: { select: SubscriptionStatisticCreatorResponse.prismaSelect() },
    } satisfies Prisma.Args<PrismaService['$']['subscription'], 'findUnique'>['select'];
  }
}
