import { Prisma } from '@app/common/prisma/.generated/client';
import { ChallengeStatus, ChallengeType } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { BadRequestException, Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { PrismaService } from '../../../libs/common/src';
import { SystemChallengeResponse } from '../dto/response/system/challenge.system.response';
import { ChallengeStrategyRegistry } from '../strategy/strategy.registry';
import { IRestartChainPayload } from '../types/chain.restart.types';
import { TChainMetaPayload } from '../types/challenges.meta.types';
import { ChallengeResult } from '../types/progress.chain.type';
import { GroupedChallenges, ProgressPayload } from '../types/progress.payload';
import { getChainMap } from '../utils/progress.chain.util';
import { ChainSystemService } from './challenges-chain/challenges.chain.system.service';
import { ChallengesMetaSystemService } from './challenges-meta/challenges.meta.system.service';
import { ChallengesNotificationsService } from './challenges.notifications.service';
import { ChainValidationService } from './validation/chain.validation';
import { ChallengeValidationService } from './validation/challenge.validation';

@Injectable()
export class ChallengesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly challengeStrategyRegistry: ChallengeStrategyRegistry,
    private readonly chainValidationService: ChainValidationService,
    private readonly challengeValidationService: ChallengeValidationService,
    private readonly chainSystemService: ChainSystemService,
    private readonly challengesMetaSystemService: ChallengesMetaSystemService,
    private readonly challengesNotificationsService: ChallengesNotificationsService,
  ) {}

  public async challengeProgress<T extends ChallengeType>(
    type: T,
    payload: ProgressPayload[T],
    tx: PrismaTransaction = this.prisma.$,
  ) {
    const storeChallenges = await tx.storeChallenge.findMany({
      select: SystemChallengeResponse.prismaSelect(payload.userId),
      where: {
        challengeTemplate: {
          type: type,
          provider: { casinoProvider: { id: payload.providerId ?? Prisma.skip } },
        },
        userChallenges: {
          some: {
            userId: payload.userId,
            status: { in: [ChallengeStatus.IN_PROCESS, ChallengeStatus.PENDING] },
          },
        },
      },
    });

    const { withChain, withoutChain } = storeChallenges.reduce(
      (acc, challenge) => {
        const key = challenge.isChain ? 'withChain' : 'withoutChain';
        const providerName = challenge.challengeTemplate.provider.name;
        const casinoProvider = challenge.challengeTemplate.provider.casinoProvider;

        if (!acc[key][providerName]) {
          acc[key][providerName] = {
            casinoProvider,
            challenges: [],
          };
        }

        acc[key][providerName].challenges.push(challenge);

        return acc;
      },
      {
        withChain: {} as GroupedChallenges,
        withoutChain: {} as GroupedChallenges,
      },
    );

    if (Object.keys(withChain).length) {
      await this.progressWithChain(payload.userId, type, withChain, payload.value, tx);
    }

    if (Object.keys(withoutChain).length) {
      await this.progressWithoutChain(type, withoutChain, payload.value, tx);
    }
    return storeChallenges;
  }

  private async progressWithoutChain(
    type: ChallengeType,
    providerWithoutChain: GroupedChallenges,
    value: string | number,
    tx: PrismaTransaction = this.prisma.$,
  ) {
    let updateChallengeMetaIds: string[] = [];
    for (const [provider, challengesMap] of Object.entries(providerWithoutChain)) {
      const validChallenges = challengesMap.challenges.filter((c) => {
        const validate = this.challengeValidationService.validateChallenge(c.settings, c.meta);
        return validate.shouldExecute;
      });

      if (!validChallenges.length) {
        continue;
      }

      const strategy = this.challengeStrategyRegistry.get(provider, challengesMap.casinoProvider);
      try {
        const results: ChallengeResult[] = challengesMap.challenges.map((c) => ({
          challenge: { targetAmount: c.targetAmount, targetLevel: c.targetLevel },
          challengeId: c.id,
          provider: provider,
          casinoProvider: c.challengeTemplate.provider.casinoProvider,
          progress: c.userChallenges,
        }));
        await strategy.reviewSystemProgress!(tx, type, results, value);
        updateChallengeMetaIds = updateChallengeMetaIds.concat(challengesMap.challenges.map((c) => c.id));
      } catch (e) {
        throw new BadRequestException({ code: 'CHALLENGE_SYSTEM_REVIEW_NOT_SUPPORTED' });
      }
    }
    await this.challengesMetaSystemService.upsertChallengeMeta(updateChallengeMetaIds, tx);
    return providerWithoutChain;
  }

  private async progressWithChain(
    userId: string,
    type: ChallengeType,
    providerWithChallenges: GroupedChallenges,
    value: string | number,
    tx: PrismaTransaction = this.prisma.$,
  ) {
    const chainMaps = getChainMap(providerWithChallenges);
    const results: ChallengeResult[] = [];
    const updateMeta: TChainMetaPayload[] = [];
    const needRestart: IRestartChainPayload[] = [];

    for (const { chainChallenges, targetAmount, targetLevel, challenges, settings, meta, chainId } of chainMaps) {
      const validation = this.chainValidationService.validateChain(settings, meta);

      const chainByOrder = new Map<number, (typeof chainChallenges)[0]>(chainChallenges.map((cc) => [cc.order, cc]));

      if (validation.shouldRestart) {
        updateMeta.push({ chainId, userId, lastComplete: DateTime.now().startOf('day').toJSDate() });
        const [_, firstChallenge] = chainByOrder.entries().next().value!;
        needRestart.push({
          chainId,
          userId,
          firstChainChallengeId: firstChallenge.challenge.userChallenges[0]?.id,
          testedChallengeId: challenges[0]?.progress.id,
        });
        continue;
      }

      if (!validation.shouldExecute) {
        continue;
      }

      const hasPending = challenges.some((c) => c.progress.status === ChallengeStatus.PENDING);

      if (hasPending) {
        continue;
      }

      for (const [index, c] of challenges.entries()) {
        const isFirst = index === 0;
        const prevCC = chainByOrder.get(c.order - 1);
        const status = prevCC?.challenge.userChallenges[0]?.status;
        const prevDone = status === ChallengeStatus.COMPLETED || status === ChallengeStatus.CAN_REWARD;

        if (isFirst || prevDone) {
          results.push({
            chainId: chainId,
            challengeId: c.challengeId,
            provider: c.provider,
            progress: [c.progress],
            casinoProvider: c.casinoProvider,
            challenge: {
              targetAmount: targetAmount,
              targetLevel: targetLevel,
            },
          });
          break;
        }
      }
    }

    for (const result of results) {
      try {
        const strategy = this.challengeStrategyRegistry.get(result.provider, result.casinoProvider);
        await strategy.reviewSystemProgress!(tx, type, [result], value);
        updateMeta.push({ chainId: result.chainId!, userId, lastComplete: DateTime.now().startOf('day').toJSDate() });
      } catch (e) {
        throw new BadRequestException({ code: 'CHALLENGE_SYSTEM_REVIEW_NOT_SUPPORTED' });
      }
    }

    if (updateMeta.length) {
      await this.challengesMetaSystemService.upsertChainMeta(updateMeta, tx);
    }

    if (needRestart.length) {
      await this.chainSystemService.restartChain(tx, needRestart);

      // const userIds = [...new Set(needRestart.map((restart) => restart.userId))];
      // this.challengesNotificationsService.sendChallengeResetNotification(userIds, tx);
    }

    return providerWithChallenges;
  }
}
