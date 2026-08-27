import { BadRequestException, Injectable } from '@nestjs/common';
import crypto from 'crypto';
import { MurLock } from 'murlock';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma, SubscriptionReferralStatus } from '../../../../libs/common/src/prisma/.generated/client';
import { WebSocketEvent } from '../../../websockets/websockets.enum';
import { WebSocketsGateway } from '../../../websockets/websockets.gateway';
import { SubscriptionReferralUserResponse } from '../../dto/responses/subscription-referral.user.response';
import { CasinosNotificationsService } from './notifications.common.service';

@Injectable()
export class CasinosConnectionsUserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly webSockets: WebSocketsGateway,
    private readonly casinosNotificationsService: CasinosNotificationsService,
  ) {}

  public async getProviderViaEnum(provider: string) {
    return await this.prisma.$.casinoProvider.findFirstOrThrow({
      select: { id: true },
      where: { isDisabled: false, default: provider },
    });
  }

  @MurLock(5000, 'casino-referral-connect', 'userId', 'providerId')
  public async connect(
    userId: string,
    creatorId: string,
    providerId: string,
    body: Pick<Prisma.SubscriptionReferralUncheckedCreateInput, 'casinoUsername' | 'betId'>,
  ): Promise<SubscriptionReferralUserResponse> {
    const [subscription, existUsernameReferral, existProviderReferral, provider, ownedCasinoReferral] =
      await Promise.all([
        this.prisma.$.subscription.findFirst({
          select: { id: true, subscriberId: true, subscribedToId: true },
          where: { subscriberId: userId, subscribedToId: creatorId },
        }),
        this.prisma.$.casinoReferral.findFirst({
          select: { id: true, userId: true, subscriptionReferral: { select: { status: true } } },
          where: {
            providerId,
            casinoUsername: body.casinoUsername,
            subscriptionReferral: { subscription: { subscriberId: { not: userId } } },
          },
        }),
        this.prisma.$.casinoReferral.findFirst({
          select: { id: true, userId: true, subscriptionReferral: { select: { status: true } } },
          where: {
            providerId,
            subscriptionReferral: { subscription: { subscriberId: userId, subscribedToId: { not: creatorId } } },
          },
        }),
        this.prisma.$.casinoProvider.findFirst({
          select: { id: true },
          where: { id: providerId, isDisabled: false },
        }),
        this.prisma.$.casinoReferral.findFirst({
          select: { id: true },
          where: { providerId, casinoUsername: body.casinoUsername, userId },
        }),
      ]);

    if (!provider) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_NOT_FOUND' });
    }
    if (!subscription) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
    }
    if (existUsernameReferral) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_REFFERAL_USERNAME_EXIST' });
    }
    if (existProviderReferral) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_REFFERAL_RELATED_OTHER_CREATOR' });
    }

    const refferal = await this.prisma.$.$transaction(async (tx) => {
      await tx.casinoReferral.createMany({
        skipDuplicates: true,
        data: { providerId, casinoUsername: body.casinoUsername },
      });

      const referral = await tx.subscriptionReferral.upsert({
        select: SubscriptionReferralUserResponse.prismaSelect(),
        where: { providerId_subscriptionId: { providerId: providerId, subscriptionId: subscription.id } },
        create: {
          providerId,
          subscriptionId: subscription.id,
          betId: body.betId ?? null,
          casinoUsername: body.casinoUsername,
          verificationCode: crypto.randomInt(111111, 999999),
          status: ownedCasinoReferral ? SubscriptionReferralStatus.APPROVED : SubscriptionReferralStatus.PENDING,
        },
        update: {
          providerId,
          subscriptionId: subscription.id,
          betId: body.betId ?? null,
          casinoUsername: body.casinoUsername,
          verificationCode: crypto.randomInt(111111, 999999),
          status: ownedCasinoReferral ? SubscriptionReferralStatus.APPROVED : SubscriptionReferralStatus.PENDING,
        },
      });

      if (referral.status === SubscriptionReferralStatus.APPROVED) {
        await tx.casinoReferral.updateMany({
          where: { providerId: referral.provider.id, userId: referral.subscription.subscriberId },
          data: { userId: null },
        });
        await tx.casinoReferral.updateMany({
          where: { providerId: referral.provider.id, casinoUsername: referral.casinoUsername },
          data: { userId: referral.subscription.subscriberId },
        });

        await this.casinosNotificationsService.sendReferralRequestApprovedNotification(referral, tx);
        await this.webSockets.sendToUser(
          referral.subscription.subscriberId,
          WebSocketEvent.REFERRAL_APPROVED,
          referral,
        );
      }

      return referral;
    });

    await this.webSockets.sendToUser(
      refferal.subscription.subscribedToId,
      WebSocketEvent.CASINO_REFFERAL_CREATED,
      refferal,
    );

    return refferal;
  }
}
