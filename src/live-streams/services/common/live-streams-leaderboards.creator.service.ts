import { PrismaService } from '@app/common';
import {
  LiveStreamLeaderboard,
  LiveStreamLeaderboardExcludeType,
  LiveStreamLeaderboardPeriod,
  LiveStreamLeaderboardStatus,
  Prisma,
} from '@app/common/prisma/.generated/client';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { DateTime } from 'luxon';
import { CreateLiveStreamLeaderboardCreatorBody } from 'src/live-streams/dto/requests/body/create-live-stream-leaderboard.creator.body';
import { ExcludeLiveStreamLeaderboardUserCreatorBody } from 'src/live-streams/dto/requests/body/exclude-live-stream-leaderboards-user.creator.body';
import { UpdateLiveStreamLeaderboardRecordCreatorBody } from 'src/live-streams/dto/requests/body/update-live-stream-leaderboard-record.creator.body';
import { UpdateLiveStreamLeaderboardCreatorBody } from 'src/live-streams/dto/requests/body/update-live-stream-leaderboard.creator.body';
import { LiveStreamLeaderboardRecordCommonParams } from 'src/live-streams/dto/requests/params/live-stream-leaderboard-record.common.params';
import {
  FindLiveStreamsLeaderboardsExcludesCreatorQuery,
  FindLiveStreamsLeaderboardsExcludesCreatorQuerySort,
} from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards-excludes.creator.query';
import { FindLiveStreamLeaderboardsRecordsCreatorQuery } from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards-records.creator.query';
import { FindLiveStreamsLeaderboardsRecordsPublicQuerySort } from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards-records.public.query';
import {
  FindLiveStreamsLeaderboardsPublicQuery,
  FindLiveStreamsLeaderboardsPublicQuerySort,
} from 'src/live-streams/dto/requests/query/find-live-streams-leaderboards.public.query';
import { LiveStreamLeaderboardExcludeCreatorResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-exclude.creator.response';
import { LiveStreamLeaderboardRecordAdminResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard-record.admin.response';
import { LiveStreamLeaderboardCreatorResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard.creator.response';
import { LEADERBOARD_PERIOD_TO_LUXON_UNIT } from 'src/live-streams/live-streams.const';
import { QueueLeaderboardsTask, QueueName } from 'src/live-streams/live-streams.enum';
import { LiveStreamsLeaderboardsCommonService } from 'src/live-streams/services/common/live-streams-leaderboards.common.service';

@Injectable()
export class LiveStreamsLeaderboardsCreatorService {
  constructor(
    @InjectQueue(QueueName.LIVE_STREAMS_LEADERBOARDS_QUEUE)
    private readonly queue: Queue<Pick<LiveStreamLeaderboard, 'id'>, QueueLeaderboardsTask>,
    private readonly prisma: PrismaService,
    private readonly leaderboardsCommonService: LiveStreamsLeaderboardsCommonService,
  ) {}

  public async createLiveStreamLeaderboard(
    creatorId: string,
    body: CreateLiveStreamLeaderboardCreatorBody,
  ): Promise<LiveStreamLeaderboardCreatorResponse> {
    if (DateTime.fromJSDate(body.endedAt) < DateTime.now()) {
      throw new BadRequestException({ code: 'LEADERBOARD_ALREADY_ENDED' });
    }
    if (DateTime.fromJSDate(body.startedAt) > DateTime.fromJSDate(body.endedAt)) {
      throw new BadRequestException({ code: 'INVALID_DATE_INTERVAL' });
    }

    const prizes = body.prizes.map<Prisma.LiveStreamLeaderboardPrizeCreateManyLeaderboardInput>((prize, index) => {
      return { cash: prize.cash, order: index + 1 };
    });

    const startedAt =
      body.period && body.period !== LiveStreamLeaderboardPeriod.CUSTOM
        ? DateTime.now().startOf(LEADERBOARD_PERIOD_TO_LUXON_UNIT[body.period]).toJSDate()
        : DateTime.fromJSDate(body.startedAt).toJSDate();

    const endedAt =
      body.period && body.period !== LiveStreamLeaderboardPeriod.CUSTOM
        ? DateTime.now().endOf(LEADERBOARD_PERIOD_TO_LUXON_UNIT[body.period]).toJSDate()
        : DateTime.fromJSDate(body.endedAt).toJSDate();

    const leaderboard = await this.prisma.$.$transaction(async (tx) => {
      const created = await tx.liveStreamLeaderboard.create({
        select: LiveStreamLeaderboardCreatorResponse.prismaSelect(),
        data: {
          creatorId,
          name: body.name,
          startedAt: startedAt,
          endedAt: endedAt,
          period: body.period,
          isPaused: body.isPaused ?? Prisma.skip,
          isPrimary: body.isPrimary ?? Prisma.skip,
          autoRecreate: body.autoRecreate,
          maskUsernames: body.maskUsernames,
          rules: body.rules ?? Prisma.skip,
          positionsTotalCount: prizes.length,
          prizes: { createMany: { data: prizes } },

          positionsTopCash: Decimal.max(...body.prizes.map((prize) => prize.cash || 0), 0),
          positionsSummaryCash: Decimal.sum(...body.prizes.map((prize) => prize.cash || 0), 0),
        },
      });

      if (typeof body.isPrimary === 'boolean' && created.isPrimary === true) {
        await tx.liveStreamLeaderboard.updateMany({
          where: { id: { not: created.id }, creatorId },
          data: { isPrimary: false },
        });
      }

      await this.leaderboardsCommonService.syncLeaderboard(created.id, tx);

      return created;
    });

    await this.queue.add(QueueLeaderboardsTask.START_LEADERBOARD, leaderboard, {
      jobId: crypto
        .createHash('md5')
        .update(QueueLeaderboardsTask.START_LEADERBOARD)
        .update(leaderboard.id)
        .digest('hex'),
      delay: DateTime.fromJSDate(leaderboard.startedAt).diffNow('milliseconds').as('milliseconds'),
    });

    await this.queue.add(QueueLeaderboardsTask.COMPLETE_LEADERBOARD, leaderboard, {
      jobId: crypto
        .createHash('md5')
        .update(QueueLeaderboardsTask.COMPLETE_LEADERBOARD)
        .update(leaderboard.id)
        .digest('hex'),
      delay: DateTime.fromJSDate(leaderboard.endedAt).diffNow('milliseconds').as('milliseconds'),
    });

    return leaderboard;
  }

  public async updateLiveStreamLeaderboard(
    creatorId: string,
    leaderboardId: string,
    body: UpdateLiveStreamLeaderboardCreatorBody,
  ): Promise<LiveStreamLeaderboardCreatorResponse> {
    const exists = await this.prisma.$.liveStreamLeaderboard.findFirst({
      select: { id: true, startedAt: true, endedAt: true },
      where: { id: leaderboardId, creatorId },
    });

    if (!exists) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }
    if (DateTime.now() > DateTime.fromJSDate(exists.endedAt)) {
      throw new BadRequestException({ code: 'LEADERBOARD_ALREADY_ENDED' });
    }
    if (body.endedAt && DateTime.fromJSDate(body.endedAt) < DateTime.now()) {
      throw new BadRequestException({ code: 'LEADERBOARD_ALREADY_ENDED' });
    }
    if (DateTime.fromJSDate(body.startedAt || exists.startedAt) > DateTime.fromJSDate(body.endedAt || exists.endedAt)) {
      throw new BadRequestException({ code: 'INVALID_DATE_INTERVAL' });
    }

    const startedAt =
      body.period && body.period !== LiveStreamLeaderboardPeriod.CUSTOM
        ? DateTime.now().startOf(LEADERBOARD_PERIOD_TO_LUXON_UNIT[body.period]).toJSDate()
        : DateTime.fromJSDate(body.startedAt ?? exists.startedAt).toJSDate();

    const endedAt =
      body.period && body.period !== LiveStreamLeaderboardPeriod.CUSTOM
        ? DateTime.now().endOf(LEADERBOARD_PERIOD_TO_LUXON_UNIT[body.period]).toJSDate()
        : DateTime.fromJSDate(body.endedAt ?? exists.endedAt).toJSDate();

    const leaderboard = await this.prisma.$.$transaction(async (tx) => {
      const updated = await tx.liveStreamLeaderboard.update({
        select: LiveStreamLeaderboardCreatorResponse.prismaSelect(),
        where: { id: leaderboardId },
        data: {
          startedAt: startedAt ?? Prisma.skip,
          endedAt: body.status === LiveStreamLeaderboardStatus.FINISHED ? new Date() : (endedAt ?? Prisma.skip),

          name: body.name ?? Prisma.skip,
          period: body.period ?? Prisma.skip,
          isPaused: body.isPaused ?? Prisma.skip,
          isPrimary: body.isPrimary ?? Prisma.skip,
          maskUsernames: body.maskUsernames ?? Prisma.skip,
          autoRecreate: body.autoRecreate ?? Prisma.skip,
          rules: body.rules ?? Prisma.skip,
          positionsTotalCount: body.prizes ? body.prizes.length : Prisma.skip,

          positionsTopCash: body.prizes ? Decimal.max(...body.prizes.map((prize) => prize.cash || 0), 0) : Prisma.skip,
          positionsSummaryCash: body.prizes
            ? Decimal.sum(...body.prizes.map((prize) => prize.cash || 0), 0)
            : Prisma.skip,
        },
      });

      if (typeof body.prizes === 'object') {
        const prizes = body.prizes.map<Prisma.LiveStreamLeaderboardPrizeCreateManyInput>((prize, index) => {
          return { cash: prize.cash, order: index + 1, leaderboardId: updated.id };
        });

        await tx.liveStreamLeaderboardPrize.deleteMany({ where: { leaderboardId: updated.id } });
        await tx.liveStreamLeaderboardPrize.createMany({ data: prizes });
      }

      if (typeof body.isPrimary === 'boolean' && updated.isPrimary === true) {
        await tx.liveStreamLeaderboard.updateMany({
          where: { id: { not: updated.id }, creatorId },
          data: { isPrimary: false },
        });
      }

      if (!updated.isPaused) {
        await this.leaderboardsCommonService.syncLeaderboard(updated.id, tx);
      }

      return updated;
    });

    await this.queue.remove(
      crypto.createHash('md5').update(QueueLeaderboardsTask.START_LEADERBOARD).update(leaderboard.id).digest('hex'),
    );
    await this.queue.remove(
      crypto.createHash('md5').update(QueueLeaderboardsTask.COMPLETE_LEADERBOARD).update(leaderboard.id).digest('hex'),
    );

    await this.queue.add(QueueLeaderboardsTask.START_LEADERBOARD, leaderboard, {
      jobId: crypto
        .createHash('md5')
        .update(QueueLeaderboardsTask.START_LEADERBOARD)
        .update(leaderboard.id)
        .digest('hex'),
      delay: DateTime.fromJSDate(leaderboard.startedAt).diffNow('milliseconds').as('milliseconds'),
    });

    await this.queue.add(QueueLeaderboardsTask.COMPLETE_LEADERBOARD, leaderboard, {
      jobId: crypto
        .createHash('md5')
        .update(QueueLeaderboardsTask.COMPLETE_LEADERBOARD)
        .update(leaderboard.id)
        .digest('hex'),
      delay: DateTime.fromJSDate(leaderboard.endedAt).diffNow('milliseconds').as('milliseconds'),
    });

    return leaderboard;
  }

  public async deleteLiveStreamLeaderboard(
    creatorId: string,
    leaderboardId: string,
  ): Promise<LiveStreamLeaderboardCreatorResponse> {
    const exists = await this.prisma.$.liveStreamLeaderboard.findFirst({
      select: { id: true, endedAt: true },
      where: { id: leaderboardId, creatorId },
    });

    if (!exists) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }
    if (DateTime.now() >= DateTime.fromJSDate(exists.endedAt)) {
      throw new BadRequestException({ code: 'LEADERBOARD_ALREADY_ENDED' });
    }

    const leaderboard = await this.prisma.$.liveStreamLeaderboard.delete({
      select: LiveStreamLeaderboardCreatorResponse.prismaSelect(),
      where: { id: leaderboardId },
    });

    await this.queue.remove(
      crypto.createHash('md5').update(QueueLeaderboardsTask.START_LEADERBOARD).update(leaderboard.id).digest('hex'),
    );
    await this.queue.remove(
      crypto.createHash('md5').update(QueueLeaderboardsTask.COMPLETE_LEADERBOARD).update(leaderboard.id).digest('hex'),
    );

    return leaderboard;
  }

  public async findLiveStreamLeaderboardRecords(
    creatorId: string,
    query: FindLiveStreamLeaderboardsRecordsCreatorQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardRecordAdminResponse>> {
    const search: Prisma.LiveStreamLeaderboardRecordWhereInput[] = [
      { user: { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.LiveStreamLeaderboardRecordWhereInput = {
      OR: query.search ? search : Prisma.skip,
      statusPayment: { in: query.statusesPayment ?? Prisma.skip },
      leaderboard: { creatorId, id: { in: query.leaderboardIds ?? Prisma.skip } },
    };

    const order: Record<
      FindLiveStreamsLeaderboardsRecordsPublicQuerySort,
      Prisma.LiveStreamLeaderboardRecordOrderByWithRelationInput
    > = {
      [FindLiveStreamsLeaderboardsRecordsPublicQuerySort.ORDER]: { order: query.sortOrder },
      [FindLiveStreamsLeaderboardsRecordsPublicQuerySort.CASH]: { prize: { cash: query.sortOrder } },
      [FindLiveStreamsLeaderboardsRecordsPublicQuerySort.POINTS]: { points: query.sortOrder },
      [FindLiveStreamsLeaderboardsRecordsPublicQuerySort.USERNAME]: { user: { username: query.sortOrder } },
    };

    return await this.prisma.$.liveStreamLeaderboardRecord.findManyWithCount(
      { skip: query.skip, take: query.take },
      { where, orderBy: order[query.sort], select: LiveStreamLeaderboardRecordAdminResponse.prismaSelect() },
    );
  }

  public async findLiveStreamLeaderboardRecordByOrder(
    creatorId: string,
    params: LiveStreamLeaderboardRecordCommonParams,
  ): Promise<LiveStreamLeaderboardRecordAdminResponse> {
    const record = await this.prisma.$.liveStreamLeaderboardRecord.findFirst({
      where: { order: params.leaderboardOrder, leaderboard: { id: params.leaderboardId, creatorId } },
      select: LiveStreamLeaderboardRecordAdminResponse.prismaSelect(),
    });

    if (!record) {
      throw new BadRequestException({ code: 'LEADERBOARD_RECORD_NOT_FOUND' });
    }

    return record;
  }

  public async updateLiveStreamLeaderboardRecordByOrder(
    creatorId: string,
    params: LiveStreamLeaderboardRecordCommonParams,
    body: UpdateLiveStreamLeaderboardRecordCreatorBody,
  ): Promise<LiveStreamLeaderboardRecordAdminResponse> {
    const record = await this.prisma.$.liveStreamLeaderboardRecord.findFirst({
      where: { order: params.leaderboardOrder, leaderboard: { id: params.leaderboardId, creatorId } },
      select: { id: true },
    });

    if (!record) {
      throw new BadRequestException({ code: 'LEADERBOARD_RECORD_NOT_FOUND' });
    }

    return await this.prisma.$.liveStreamLeaderboardRecord.update({
      select: LiveStreamLeaderboardRecordAdminResponse.prismaSelect(),
      where: { leaderboardId_order: { leaderboardId: params.leaderboardId, order: params.leaderboardOrder } },
      data: {
        statusPayment: body.statusPayment ?? Prisma.skip,
        prizeAddress: typeof body.prizeAddress !== 'undefined' ? body.prizeAddress : Prisma.skip,
        prizeTransaction: typeof body.prizeTransaction !== 'undefined' ? body.prizeTransaction : Prisma.skip,
      },
    });
  }

  public async findLiveStreamLeaderboards(
    creatorId: string,
    query: FindLiveStreamsLeaderboardsPublicQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardCreatorResponse>> {
    const search: Prisma.LiveStreamLeaderboardWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.LiveStreamLeaderboardWhereInput = {
      OR: query.search ? search : Prisma.skip,
      creatorId,
      isPaused: query.isPaused ?? Prisma.skip,
      isPrimary: query.isPrimary ?? Prisma.skip,
      period: { in: query.periods ?? Prisma.skip },
      status: { in: query.statuses ?? Prisma.skip },
      startedAt: { gte: query.startedAtGte ?? Prisma.skip, lte: query.startedAtLte ?? Prisma.skip },
      endedAt: { gte: query.endedAtGte ?? Prisma.skip, lte: query.endedAtLte ?? Prisma.skip },
    };

    const order: Record<
      FindLiveStreamsLeaderboardsPublicQuerySort,
      Prisma.LiveStreamLeaderboardOrderByWithRelationInput
    > = {
      [FindLiveStreamsLeaderboardsPublicQuerySort.IS_PRIMARY]: { isPrimary: query.sortOrder },
      [FindLiveStreamsLeaderboardsPublicQuerySort.SUMMARY_CASH]: { positionsSummaryCash: query.sortOrder },
      [FindLiveStreamsLeaderboardsPublicQuerySort.STARTED_AT]: { startedAt: query.sortOrder },
      [FindLiveStreamsLeaderboardsPublicQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindLiveStreamsLeaderboardsPublicQuerySort.NAME]: { name: query.sortOrder },
    };

    return await this.prisma.$.liveStreamLeaderboard.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: LiveStreamLeaderboardCreatorResponse.prismaSelect(),
      },
    );
  }

  public async findLiveStreamsLeaderboardById(
    creatorId: string,
    leaderboardId: string,
  ): Promise<LiveStreamLeaderboardCreatorResponse> {
    const leaderboard = await this.prisma.$.liveStreamLeaderboard.findFirst({
      where: { id: leaderboardId, creatorId },
      select: LiveStreamLeaderboardCreatorResponse.prismaSelect(),
    });

    if (!leaderboard) {
      throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
    }

    return leaderboard;
  }

  public async findExcludesUsers(
    creatorId: string,
    query: FindLiveStreamsLeaderboardsExcludesCreatorQuery,
  ): Promise<PaginatedResponseShape<LiveStreamLeaderboardExcludeCreatorResponse>> {
    const search: Prisma.LiveStreamLeaderboardExcludeWhereInput[] = [
      { user: { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.LiveStreamLeaderboardExcludeWhereInput = {
      OR: query.search ? search : Prisma.skip,
      creatorId,
      type: { in: query.types ?? Prisma.skip },
      userId: { in: query.userIds ?? Prisma.skip },
      leaderboardId: { in: query.leaderboardIds ?? Prisma.skip },
    };

    const order: Record<
      FindLiveStreamsLeaderboardsExcludesCreatorQuerySort,
      Prisma.LiveStreamLeaderboardExcludeOrderByWithRelationInput
    > = {
      [FindLiveStreamsLeaderboardsExcludesCreatorQuerySort.ID]: { id: query.sortOrder },
      [FindLiveStreamsLeaderboardsExcludesCreatorQuerySort.TYPE]: { type: query.sortOrder },
      [FindLiveStreamsLeaderboardsExcludesCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
    };

    return await this.prisma.$.liveStreamLeaderboardExclude.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: LiveStreamLeaderboardExcludeCreatorResponse.prismaSelect(),
      },
    );
  }

  public async excludeUser(
    creatorId: string,
    body: ExcludeLiveStreamLeaderboardUserCreatorBody,
  ): Promise<LiveStreamLeaderboardExcludeCreatorResponse> {
    if (body.leaderboardId) {
      const leaderboard = await this.prisma.$.liveStreamLeaderboard.findFirst({
        select: { id: true },
        where: { id: body.leaderboardId, creatorId },
      });

      if (!leaderboard) {
        throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
      }
    }

    const [excluded, leaderboards] = await Promise.all([
      this.prisma.$.liveStreamLeaderboardExclude.findFirst({
        select: { id: true },
        where: {
          creatorId,
          userId: body.userId,
          leaderboardId: body.leaderboardId ?? null,
        },
      }),
      this.prisma.$.liveStreamLeaderboard.findMany({
        select: { id: true },
        where: {
          creatorId,
          id: body.leaderboardId ?? Prisma.skip,
          startedAt: { lte: DateTime.now().toJSDate() },
          endedAt: { gte: DateTime.now().toJSDate() },
          records: { some: { userId: body.userId } },
        },
      }),
    ]);

    if (excluded) {
      throw new BadRequestException({ code: 'LEADERBOARD_RECORD_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const record = await tx.liveStreamLeaderboardExclude.create({
        select: LiveStreamLeaderboardExcludeCreatorResponse.prismaSelect(),
        data: {
          creatorId,
          userId: body.userId,
          leaderboardId: body.leaderboardId ?? Prisma.skip,
          type: body.leaderboardId
            ? LiveStreamLeaderboardExcludeType.LEADERBOARD
            : LiveStreamLeaderboardExcludeType.GLOBAL,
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
    body: ExcludeLiveStreamLeaderboardUserCreatorBody,
  ): Promise<LiveStreamLeaderboardExcludeCreatorResponse> {
    if (body.leaderboardId) {
      const leaderboard = await this.prisma.$.liveStreamLeaderboard.findFirst({
        select: { id: true },
        where: { id: body.leaderboardId, creatorId },
      });

      if (!leaderboard) {
        throw new BadRequestException({ code: 'LEADERBOARD_NOT_FOUND' });
      }
    }

    const [excluded, leaderboards] = await Promise.all([
      this.prisma.$.liveStreamLeaderboardExclude.findFirst({
        select: LiveStreamLeaderboardExcludeCreatorResponse.prismaSelect(),
        where: { creatorId, userId: body.userId },
      }),
      this.prisma.$.liveStreamLeaderboard.findMany({
        select: { id: true },
        where: {
          creatorId,
          id: body.leaderboardId ?? Prisma.skip,
          startedAt: { lte: DateTime.now().toJSDate() },
          endedAt: { gte: DateTime.now().toJSDate() },
          records: { none: { userId: body.userId } },
        },
      }),
    ]);

    if (!excluded) {
      throw new BadRequestException({ code: 'LEADERBOARD_RECORD_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const record = await tx.liveStreamLeaderboardExclude.delete({
        select: LiveStreamLeaderboardExcludeCreatorResponse.prismaSelect(),
        where: { id: excluded.id },
      });

      for (const leaderboard of leaderboards) {
        await this.leaderboardsCommonService.syncLeaderboard(leaderboard.id, tx);
      }

      return record;
    });
  }
}
