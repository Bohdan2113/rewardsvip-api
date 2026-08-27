import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { DateTime, Interval } from 'luxon';
import { LEADERBOARD_PERIOD_TO_LUXON_UNIT } from 'src/live-streams/live-streams.const';
import { PrismaService } from '../../../libs/common/src';
import {
  Leaderboard,
  LeaderboardExcludeType,
  LeaderboardPeriod,
  LeaderboardStatus,
  Prisma,
} from '../../../libs/common/src/prisma/.generated/client';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { CreateLeaderboardCreatorBody } from '../dto/requests/body/create-leaderboard.creator.body';
import { ExcludeLeaderboardUserCreatorBody } from '../dto/requests/body/exclude-leaderboards-user.creator.body';
import { LeaderboardPrizeCreatorBody } from '../dto/requests/body/leaderboard-prize.creator.body';
import { UpdateLeaderboardRecordCreatorBody } from '../dto/requests/body/update-leaderboard-record.creator.body';
import { UpdateLeaderboardCreatorBody } from '../dto/requests/body/update-leaderboard.creator.body';
import { LeaderboardRecordCommonParams } from '../dto/requests/params/leaderboard-record.common.params';
import {
  FindLeaderboardsExcludesCreatorQuery,
  FindLeaderboardsExcludesCreatorQuerySort,
} from '../dto/requests/query/find-leaderboards-excludes.creator.query';
import { FindLeaderboardsRecordsCreatorQuery } from '../dto/requests/query/find-leaderboards-records.creator.query';
import { FindLeaderboardsRecordsPublicQuerySort } from '../dto/requests/query/find-leaderboards-records.public.query';
import { FindLeaderboardsTopsCreatorQuery } from '../dto/requests/query/find-leaderboards-tops.creator.query';
import {
  FindLeaderboardsPublicQuery,
  FindLeaderboardsPublicQuerySort,
} from '../dto/requests/query/find-leaderboards.public.query';
import { LeaderboardExcludeCreatorResponse } from '../dto/responses/leaderboard-exclude.creator.response';
import { LeaderboardRecordCreatorResponse } from '../dto/responses/leaderboard-record.creator.response';
import { LeaderboardTopPlayerPublicResponse } from '../dto/responses/leaderboard-top-player.public.response';
import { LeaderboardPublicResponse } from '../dto/responses/leaderboard.public.response';
import { QueueName, QueueTask } from '../leaderboards.enum';
import { LeaderboardsCommonService } from './leaderboards.common.service';
import { LeaderboardsNotificationsService } from './leaderboards.notifications.service';

@Injectable()
export class LeaderboardsCreatorService {
  constructor(
    @InjectQueue(QueueName.LEADERBOARDS_QUEUE)
    private readonly queue: Queue<Pick<Leaderboard, 'id'>, QueueTask>,
    private readonly prisma: PrismaService,
    private readonly leaderboardsCommonService: LeaderboardsCommonService,
    private readonly leaderboardsNotificationsService: LeaderboardsNotificationsService,
  ) {}

  public async createLeaderboard(
    creatorId: string,
    body: CreateLeaderboardCreatorBody,
  ): Promise<LeaderboardPublicResponse> {
    const interval = Interval.fromDateTimes(body.startedAt, body.endedAt);

    if (DateTime.fromJSDate(body.endedAt) < DateTime.now()) {
      throw new BadRequestException({ code: 'LEADERBOARD_ALREADY_ENDED' });
    }
    if (DateTime.fromJSDate(body.startedAt) > DateTime.fromJSDate(body.endedAt)) {
      throw new BadRequestException({ code: 'INVALID_DATE_INTERVAL' });
    }
    if (interval.toDuration().as('minutes') < 10) {
      throw new BadRequestException({ code: 'LEADERBOARD_INTERVAL_LESS_THEN_TEN_MINUTE' });
    }

    const filling = Array.from({ length: 100 - body.prizes.length }).map<LeaderboardPrizeCreatorBody>(() => ({
      cash: 0,
      points: 0,
    }));

    const prizes = body.prizes
      .concat(filling)
      .map<Prisma.LeaderboardPrizeCreateManyLeaderboardInput>((prize, index) => {
        return { cash: prize.cash, points: prize.points, order: index + 1 };
      });

    const provider = await this.prisma.$.casinoProvider.findFirst({
      select: { id: true },
      where: {
        id: body.providerId,
        isDisabled: false,
      },
    });

    if (!provider) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_NOT_FOUND' });
    }

    const startedAt =
      body.period && body.period !== LeaderboardPeriod.CUSTOM
        ? DateTime.now().startOf(LEADERBOARD_PERIOD_TO_LUXON_UNIT[body.period]).toJSDate()
        : DateTime.fromJSDate(body.startedAt).toJSDate();

    const endedAt =
      body.period && body.period !== LeaderboardPeriod.CUSTOM
        ? DateTime.now().endOf(LEADERBOARD_PERIOD_TO_LUXON_UNIT[body.period]).toJSDate()
        : DateTime.fromJSDate(body.endedAt).toJSDate();

    const leaderboard = await this.prisma.$.$transaction(async (tx) => {
      const created = await tx.leaderboard.create({
        select: LeaderboardPublicResponse.prismaSelect(),
        data: {
          creatorId,
          name: body.name,
          startedAt: startedAt,
          endedAt: endedAt,
          period: body.period,
          providerId: provider.id,
          autoRecreate: body.autoRecreate,
          maskUsernames: body.maskUsernames,
          rules: body.rules ?? Prisma.skip,
          positionsTotalCount: body.prizes.length,
          prizes: { createMany: { data: prizes } },

          positionsTopCash: Decimal.max(...body.prizes.map((prize) => prize.cash || 0), 0),
          positionsSummaryCash: Decimal.sum(...body.prizes.map((prize) => prize.cash || 0), 0),

          positionsTopPoints: Decimal.max(...body.prizes.map((p) => p.points), 0),
          positionsSummaryPoints: Decimal.sum(...body.prizes.map((p) => p.points), 0),
        },
      });

      await this.leaderboardsCommonService.syncLeaderboard(created.id, tx);

      return created;
    });

    await this.queue.add(QueueTask.START_LEADERBOARD, leaderboard, {
      jobId: crypto.createHash('md5').update(QueueTask.START_LEADERBOARD).update(leaderboard.id).digest('hex'),
      delay: DateTime.fromJSDate(leaderboard.startedAt).diffNow('milliseconds').as('milliseconds'),
    });
    await this.queue.add(QueueTask.COMPLETE_LEADERBOARD, leaderboard, {
      jobId: crypto.createHash('md5').update(QueueTask.COMPLETE_LEADERBOARD).update(leaderboard.id).digest('hex'),
      delay: DateTime.fromJSDate(leaderboard.endedAt).diffNow('milliseconds').as('milliseconds'),
    });

    return leaderboard;
  }

  public async updateLeaderboard(
    creatorId: string,
    leaderboardId: string,
    body: UpdateLeaderboardCreatorBody,
  ): Promise<LeaderboardPublicResponse> {
    const exists = await this.prisma.$.leaderboard.findFirst({
      select: { id: true, startedAt: true, endedAt: true },
      where: { id: leaderboardId, creatorId },
    });

    if (!exists) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }

    const interval = Interval.fromDateTimes(body.startedAt || exists.startedAt, body.endedAt || exists.endedAt);

    if (DateTime.now() > DateTime.fromJSDate(exists.endedAt)) {
      throw new BadRequestException({ code: 'LEADERBOARD_ALREADY_ENDED' });
    }
    if (body.endedAt && DateTime.fromJSDate(body.endedAt) < DateTime.now()) {
      throw new BadRequestException({ code: 'LEADERBOARD_ALREADY_ENDED' });
    }
    if (DateTime.fromJSDate(body.startedAt || exists.startedAt) > DateTime.fromJSDate(body.endedAt || exists.endedAt)) {
      throw new BadRequestException({ code: 'INVALID_DATE_INTERVAL' });
    }
    if (interval.toDuration().as('minutes') < 10) {
      throw new BadRequestException({ code: 'LEADERBOARD_INTERVAL_LESS_THEN_TEN_MINUTE' });
    }

    const startedAt =
      body.period && body.period !== LeaderboardPeriod.CUSTOM
        ? DateTime.now().startOf(LEADERBOARD_PERIOD_TO_LUXON_UNIT[body.period]).toJSDate()
        : DateTime.fromJSDate(body.startedAt ?? exists.startedAt).toJSDate();

    const endedAt =
      body.period && body.period !== LeaderboardPeriod.CUSTOM
        ? DateTime.now().endOf(LEADERBOARD_PERIOD_TO_LUXON_UNIT[body.period]).toJSDate()
        : DateTime.fromJSDate(body.endedAt ?? exists.endedAt).toJSDate();

    const leaderboard = await this.prisma.$.$transaction(async (tx) => {
      const updated = await tx.leaderboard.update({
        select: LeaderboardPublicResponse.prismaSelect(),
        where: { id: leaderboardId },
        data: {
          startedAt: startedAt ?? Prisma.skip,
          endedAt: body.status === LeaderboardStatus.FINISHED ? new Date() : (endedAt ?? Prisma.skip),

          name: body.name ?? Prisma.skip,
          period: body.period ?? Prisma.skip,
          autoRecreate: body.autoRecreate ?? Prisma.skip,
          maskUsernames: body.maskUsernames ?? Prisma.skip,
          rules: body.rules ?? Prisma.skip,
          positionsTotalCount: body.prizes ? body.prizes.length : Prisma.skip,

          positionsTopCash: body.prizes ? Decimal.max(...body.prizes.map((prize) => prize.cash || 0)) : Prisma.skip,
          positionsSummaryCash: body.prizes ? Decimal.sum(...body.prizes.map((prize) => prize.cash || 0)) : Prisma.skip,

          positionsTopPoints: body.prizes ? Decimal.max(...body.prizes.map((p) => p.points)) : Prisma.skip,
          positionsSummaryPoints: body.prizes ? Decimal.sum(...body.prizes.map((p) => p.points)) : Prisma.skip,
        },
      });

      if (typeof body.prizes === 'object') {
        const prizes = body.prizes.map<Prisma.LeaderboardPrizeCreateManyInput>((prize, index) => {
          return { cash: prize.cash, points: prize.points, order: index + 1, leaderboardId: updated.id };
        });

        await tx.leaderboardPrize.deleteMany({ where: { leaderboardId: updated.id } });
        await tx.leaderboardPrize.createMany({ data: prizes });
      }

      await this.leaderboardsCommonService.syncLeaderboard(updated.id, tx);

      return updated;
    });

    await this.queue.remove(
      crypto.createHash('md5').update(QueueTask.START_LEADERBOARD).update(leaderboard.id).digest('hex'),
    );
    await this.queue.remove(
      crypto.createHash('md5').update(QueueTask.COMPLETE_LEADERBOARD).update(leaderboard.id).digest('hex'),
    );

    await this.queue.add(QueueTask.START_LEADERBOARD, leaderboard, {
      jobId: crypto.createHash('md5').update(QueueTask.START_LEADERBOARD).update(leaderboard.id).digest('hex'),
      delay: DateTime.fromJSDate(leaderboard.startedAt).diffNow('milliseconds').as('milliseconds'),
    });
    await this.queue.add(QueueTask.COMPLETE_LEADERBOARD, leaderboard, {
      jobId: crypto.createHash('md5').update(QueueTask.COMPLETE_LEADERBOARD).update(leaderboard.id).digest('hex'),
      delay: DateTime.fromJSDate(leaderboard.endedAt).diffNow('milliseconds').as('milliseconds'),
    });

    return leaderboard;
  }

  public async deleteLeaderboard(creatorId: string, leaderboardId: string): Promise<LeaderboardPublicResponse> {
    const exists = await this.prisma.$.leaderboard.findFirst({
      select: { id: true, endedAt: true },
      where: { id: leaderboardId, creatorId },
    });

    if (!exists) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }
    if (DateTime.now() >= DateTime.fromJSDate(exists.endedAt)) {
      throw new BadRequestException({ code: 'LEADERBOARD_ALREADY_ENDED' });
    }

    const leaderboard = await this.prisma.$.leaderboard.delete({
      select: LeaderboardPublicResponse.prismaSelect(),
      where: { id: leaderboardId },
    });

    await this.queue.remove(
      crypto.createHash('md5').update(QueueTask.START_LEADERBOARD).update(leaderboard.id).digest('hex'),
    );
    await this.queue.remove(
      crypto.createHash('md5').update(QueueTask.COMPLETE_LEADERBOARD).update(leaderboard.id).digest('hex'),
    );

    return leaderboard;
  }

  public async findLeaderboardRecords(
    creatorId: string,
    query: FindLeaderboardsRecordsCreatorQuery,
  ): Promise<PaginatedResponseShape<LeaderboardRecordCreatorResponse>> {
    const search: Prisma.LeaderboardRecordWhereInput[] = [
      { casinoUsername: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.LeaderboardRecordWhereInput = {
      OR: query.search ? search : Prisma.skip,
      statusPayment: { in: query.statusesPayment ?? Prisma.skip },
      prize: { cash: query.statusesPayment ? { not: null } : Prisma.skip },
      leaderboard: {
        creatorId: creatorId,
        id: { in: query.leaderboardIds ?? Prisma.skip },
        endedAt: { lte: query.statusesPayment ? DateTime.now().toJSDate() : Prisma.skip },
      },
    };

    const order: Record<FindLeaderboardsRecordsPublicQuerySort, Prisma.LeaderboardRecordOrderByWithRelationInput> = {
      [FindLeaderboardsRecordsPublicQuerySort.ORDER]: { order: query.sortOrder },
      [FindLeaderboardsRecordsPublicQuerySort.POINTS]: { prize: { points: query.sortOrder } },
      [FindLeaderboardsRecordsPublicQuerySort.CASH]: { prize: { cash: query.sortOrder } },
      [FindLeaderboardsRecordsPublicQuerySort.WAGERED]: { wagered: query.sortOrder },
      [FindLeaderboardsRecordsPublicQuerySort.CASINO_USERNAME]: { casinoUsername: query.sortOrder },
    };

    return await this.prisma.$.leaderboardRecord.findManyWithCount(
      { skip: query.skip, take: query.take },
      { where, orderBy: order[query.sort], select: LeaderboardRecordCreatorResponse.prismaSelect() },
    );
  }

  public async findLeaderboardRecordByOrder(
    creatorId: string,
    params: LeaderboardRecordCommonParams,
  ): Promise<LeaderboardRecordCreatorResponse> {
    const record = await this.prisma.$.leaderboardRecord.findFirst({
      where: { order: params.leaderboardOrder, leaderboard: { id: params.leaderboardId, creatorId } },
      select: LeaderboardRecordCreatorResponse.prismaSelect(),
    });

    if (!record) {
      throw new BadRequestException({ code: 'LEADERBOARD_RECORD_NOT_FOUND' });
    }

    return record;
  }

  public async updateLeaderboardRecordByOrder(
    creatorId: string,
    params: LeaderboardRecordCommonParams,
    body: UpdateLeaderboardRecordCreatorBody,
  ) {
    const record = await this.prisma.$.leaderboardRecord.findFirst({
      where: { order: params.leaderboardOrder, leaderboard: { id: params.leaderboardId, creatorId } },
      select: LeaderboardRecordCreatorResponse.prismaSelect(),
    });

    if (!record) {
      throw new BadRequestException({ code: 'LEADERBOARD_RECORD_NOT_FOUND' });
    }

    return await this.prisma.$.leaderboardRecord.update({
      where: { leaderboardId_order: { leaderboardId: params.leaderboardId, order: params.leaderboardOrder } },
      data: {
        statusPayment: body.statusPayment ?? Prisma.skip,
        prizeAddress: body.prizeAddress ?? Prisma.skip,
        prizeTransaction: body.prizeTransaction ?? Prisma.skip,
      },
      select: LeaderboardRecordCreatorResponse.prismaSelect(),
    });
  }

  public async findLeaderboardExcludes(
    creatorId: string,
    query: FindLeaderboardsTopsCreatorQuery,
  ): Promise<PaginatedResponseShape<LeaderboardTopPlayerPublicResponse>> {
    const where: Prisma.LeaderboardRecordWhereInput = {
      createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
      providerId: { in: query.providerIds ?? Prisma.skip },
      leaderboard: { creatorId: creatorId },
    };

    const [records, total] = await Promise.all([
      this.prisma.$.leaderboardRecord.groupBy({
        by: ['casinoUsername'],
        orderBy: { _sum: { wagered: Prisma.SortOrder.desc } },
        _sum: { wagered: true },
        skip: query.skip,
        take: query.take,
        where: where,
      }),
      this.prisma.$.leaderboardRecord.findMany({
        distinct: ['casinoUsername'],
        select: { order: true },
        where: where,
      }),
    ]);

    const data = records.map<LeaderboardTopPlayerPublicResponse>((record, index) => ({
      order: query.skip + index + 1,
      casinoUsername: record.casinoUsername,
      wagered: new Decimal(record._sum.wagered ?? 0),
    }));

    return { data, total: total.length };
  }

  public async findLeaderboards(
    query: FindLeaderboardsPublicQuery,
  ): Promise<PaginatedResponseShape<LeaderboardPublicResponse>> {
    const search: Prisma.LeaderboardWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.LeaderboardWhereInput = {
      OR: query.search ? search : Prisma.skip,
      creatorId: { in: query.creatorIds ?? Prisma.skip },
      providerId: { in: query.casinos ?? Prisma.skip },
      status: { in: query.statuses ?? Prisma.skip },
      period: { in: query.periods ?? Prisma.skip },
      AND: [
        {
          OR: [
            { startedAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip } },
            { endedAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip } },
            { startedAt: { gte: query.fromDate ?? Prisma.skip }, endedAt: { lte: query.toDate ?? Prisma.skip } },
            { startedAt: { lte: query.fromDate ?? Prisma.skip }, endedAt: { gte: query.toDate ?? Prisma.skip } },
          ],
        },
      ],
    };

    const order: Record<FindLeaderboardsPublicQuerySort, Prisma.LeaderboardOrderByWithRelationInput> = {
      [FindLeaderboardsPublicQuerySort.SUMMARY_CASH]: { positionsSummaryCash: query.sortOrder },
      [FindLeaderboardsPublicQuerySort.SUMMARY_POINTS]: { positionsSummaryPoints: query.sortOrder },
      [FindLeaderboardsPublicQuerySort.POSITIONS_COUNT]: { positionsTotalCount: query.sortOrder },
      [FindLeaderboardsPublicQuerySort.STARTED_AT]: { startedAt: query.sortOrder },
      [FindLeaderboardsPublicQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindLeaderboardsPublicQuerySort.NAME]: { name: query.sortOrder },
    };

    return await this.prisma.$.leaderboard.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: LeaderboardPublicResponse.prismaSelect(),
      },
    );
  }

  public async findProviderTopPlayers(
    creatorId: string,
    query: FindLeaderboardsTopsCreatorQuery,
  ): Promise<PaginatedResponseShape<LeaderboardTopPlayerPublicResponse>> {
    const where: Prisma.LeaderboardRecordWhereInput = {
      createdAt: { gte: query.fromDate ?? Prisma.skip, lte: query.toDate ?? Prisma.skip },
      providerId: { in: query.providerIds ?? Prisma.skip },
      leaderboard: { creatorId: creatorId },
    };

    const [records, total] = await Promise.all([
      this.prisma.$.leaderboardRecord.groupBy({
        by: ['casinoUsername'],
        orderBy: { _sum: { wagered: Prisma.SortOrder.desc } },
        _sum: { wagered: true },
        skip: query.skip,
        take: query.take,
        where: where,
      }),
      this.prisma.$.leaderboardRecord.findMany({
        distinct: ['casinoUsername'],
        select: { order: true },
        where: where,
      }),
    ]);

    const data = records.map<LeaderboardTopPlayerPublicResponse>((record, index) => ({
      order: query.skip + index + 1,
      casinoUsername: record.casinoUsername,
      wagered: new Decimal(record._sum.wagered ?? 0),
    }));

    return { data, total: total.length };
  }

  public async findExcludesUsers(
    creatorId: string,
    query: FindLeaderboardsExcludesCreatorQuery,
  ): Promise<PaginatedResponseShape<LeaderboardExcludeCreatorResponse>> {
    const search: Prisma.LeaderboardExcludeWhereInput[] = [
      { casinoUsername: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.LeaderboardExcludeWhereInput = {
      creatorId: creatorId,
      OR: query.search ? search : Prisma.skip,
      type: { in: query.types ?? Prisma.skip },
      leaderboardId: { in: query.leaderboardIds ?? Prisma.skip },
    };

    const order: Record<FindLeaderboardsExcludesCreatorQuerySort, Prisma.LeaderboardExcludeOrderByWithRelationInput> = {
      [FindLeaderboardsExcludesCreatorQuerySort.ID]: { id: query.sortOrder },
      [FindLeaderboardsExcludesCreatorQuerySort.TYPE]: { type: query.sortOrder },
      [FindLeaderboardsExcludesCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
    };

    return await this.prisma.$.leaderboardExclude.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: LeaderboardExcludeCreatorResponse.prismaSelect(),
      },
    );
  }

  public async excludeUser(
    creatorId: string,
    body: ExcludeLeaderboardUserCreatorBody,
  ): Promise<LeaderboardExcludeCreatorResponse> {
    const [provider, excluded, leaderboards] = await Promise.all([
      this.prisma.$.casinoProvider.findFirst({
        select: { id: true },
        where: {
          id: body.providerId,
        },
      }),
      this.prisma.$.leaderboardExclude.findFirst({
        select: { id: true },
        where: {
          creatorId: creatorId,
          providerId: body.providerId,
          casinoUsername: body.casinoUsername,
          leaderboardId: body.leaderboardId ?? null,
        },
      }),
      this.prisma.$.leaderboard.findMany({
        select: { id: true },
        where: {
          creatorId: creatorId,
          providerId: body.providerId,
          startedAt: { lte: DateTime.now().toJSDate() },
          endedAt: { gte: DateTime.now().toJSDate() },
          records: { some: { casinoUsername: body.casinoUsername } },
        },
      }),
    ]);

    if (!provider) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_NOT_FOUND' });
    }
    if (excluded) {
      throw new BadRequestException({ code: 'LEADERBOARD_RECORD_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const record = await tx.leaderboardExclude.create({
        select: LeaderboardExcludeCreatorResponse.prismaSelect(),
        data: {
          creatorId: creatorId,
          providerId: provider.id,
          casinoUsername: body.casinoUsername,
          leaderboardId: body.leaderboardId ?? Prisma.skip,
          type: body.leaderboardId ? LeaderboardExcludeType.LEADERBOARD : LeaderboardExcludeType.GLOBAL,
        },
      });

      for (const leaderboard of leaderboards) {
        await this.leaderboardsCommonService.syncLeaderboard(leaderboard.id, tx);
      }

      return record;
    });
  }

  public async unexcludeUser(
    creatorId: string,
    body: ExcludeLeaderboardUserCreatorBody,
  ): Promise<LeaderboardExcludeCreatorResponse> {
    const [provider, excluded, leaderboards] = await Promise.all([
      this.prisma.$.casinoProvider.findFirst({
        select: { id: true },
        where: {
          id: body.providerId,
        },
      }),
      this.prisma.$.leaderboardExclude.findFirst({
        select: { id: true },
        where: {
          creatorId: creatorId,
          providerId: body.providerId,
          casinoUsername: body.casinoUsername,
        },
      }),
      this.prisma.$.leaderboard.findMany({
        select: { id: true },
        where: {
          creatorId: creatorId,
          providerId: body.providerId,
          startedAt: { lte: DateTime.now().toJSDate() },
          endedAt: { gte: DateTime.now().toJSDate() },
          records: { none: { casinoUsername: body.casinoUsername } },
        },
      }),
    ]);

    if (!provider) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_NOT_FOUND' });
    }
    if (!excluded) {
      throw new BadRequestException({ code: 'LEADERBOARD_RECORD_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const record = await tx.leaderboardExclude.delete({
        select: LeaderboardExcludeCreatorResponse.prismaSelect(),
        where: { id: excluded.id },
      });

      for (const leaderboard of leaderboards) {
        await this.leaderboardsCommonService.syncLeaderboard(leaderboard.id, tx);
      }

      return record;
    });
  }
}
