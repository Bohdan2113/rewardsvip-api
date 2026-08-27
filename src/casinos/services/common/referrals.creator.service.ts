import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { BadRequestException, Injectable } from '@nestjs/common';
import { MurLock } from 'murlock';
import { UpdateReferralsCreatorBody } from 'src/casinos/dto/requests/body/common/update-referrals.creator.body';
import { WebSocketEvent } from 'src/websockets/websockets.enum';
import { WebSocketsGateway } from 'src/websockets/websockets.gateway';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma, SubscriptionReferralStatus } from '../../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../../libs/common/src/shared/dto/response/paginated.response';
import { UpdateReferralCreatorBody } from '../../dto/requests/body/common/update-referral.creator.body';
import {
  FindReferralsCreatorQuery,
  FindReferralsCreatorQuerySort,
} from '../../dto/requests/query/find-referrals.creator.query';
import { SubscriptionReferralCreatorResponse } from '../../dto/responses/subscription-referral.creator.response';
import { CasinosNotificationsService } from './notifications.common.service';

@Injectable()
export class CasinosReferralsCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly webSockets: WebSocketsGateway,
    private readonly casinosNotificationsService: CasinosNotificationsService,
  ) {}

  public async findAllReferrals(
    creatorId: string,
    query: FindReferralsCreatorQuery,
  ): Promise<PaginatedResponseShape<SubscriptionReferralCreatorResponse>> {
    const search: Prisma.SubscriptionReferralWhereInput[] = [
      { casinoUsername: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      {
        subscription: {
          subscriber: {
            OR: [
              { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
              { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
            ],
          },
        },
      },
    ];

    const where: Prisma.SubscriptionReferralFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      status: { in: query.statuses ?? Prisma.skip },
      providerId: { in: query.casinos ?? Prisma.skip },
      subscription: { subscribedToId: creatorId },
    };

    const order: Record<FindReferralsCreatorQuerySort, Prisma.SubscriptionReferralOrderByWithRelationInput> = {
      [FindReferralsCreatorQuerySort.USERNAME]: { subscription: { subscriber: { username: query.sortOrder } } },
      [FindReferralsCreatorQuerySort.STATUS]: { status: query.sortOrder },
      [FindReferralsCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindReferralsCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
    };

    return await this.prisma.$.subscriptionReferral.findManyWithCount(
      { skip: query.skip, take: query.take },
      { where, orderBy: order[query.sort], select: SubscriptionReferralCreatorResponse.prismaSelect() },
    );
  }

  public async findOneReferral(creatorId: string, connectionId: string): Promise<SubscriptionReferralCreatorResponse> {
    const referral = await this.prisma.$.subscriptionReferral.findFirst({
      where: { id: connectionId, subscription: { subscribedToId: creatorId } },
      select: SubscriptionReferralCreatorResponse.prismaSelect(),
    });

    if (!referral) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_REFFERAL_NOT_FOUND' });
    }

    return referral;
  }

  @MurLock(5000, 'referral-update', 'creatorId')
  public async updateOneReferral(
    creatorId: string,
    connectionId: string,
    body: UpdateReferralCreatorBody,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<SubscriptionReferralCreatorResponse> {
    const referral = await this.prisma.$.subscriptionReferral.findFirst({
      where: { id: connectionId, subscription: { subscribedToId: creatorId } },
      select: {
        id: true,
        status: true,
        providerId: true,
        subscription: { select: { subscriberId: true, subscribedTo: { select: { username: true } } } },
      },
    });

    if (!referral) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_REFFERAL_NOT_FOUND' });
    }

    const updated = await tx.subscriptionReferral.update({
      select: SubscriptionReferralCreatorResponse.prismaSelect(),
      where: { id: referral.id },
      data: { status: body.status ?? Prisma.skip },
    });

    if (body.status === updated.status && updated.status === SubscriptionReferralStatus.APPROVED) {
      await tx.casinoReferral.updateMany({
        where: {
          providerId: referral.providerId,
          userId: referral.subscription.subscriberId,
        },
        data: { userId: null },
      });
      await tx.casinoReferral.updateMany({
        where: {
          providerId: referral.providerId,
          casinoUsername: updated.casinoUsername,
        },
        data: { userId: referral.subscription.subscriberId },
      });

      await this.casinosNotificationsService.sendReferralRequestApprovedNotification(referral, tx);
      await this.webSockets.sendToUser(referral.subscription.subscriberId, WebSocketEvent.REFERRAL_APPROVED, updated);
    }

    return updated;
  }

  public async updateManyReferrals(creatorId: string, body: UpdateReferralsCreatorBody): Promise<void> {
    const referrals = await this.prisma.$.subscriptionReferral.findMany({
      select: { id: true },
      where: { id: { in: body.connectionIds }, subscription: { subscribedToId: creatorId } },
    });

    return await this.prisma.$.$transaction(async (tx) => {
      for (const referral of referrals) {
        await this.updateOneReferral(creatorId, referral.id, body, tx);
      }
    });
  }
}
