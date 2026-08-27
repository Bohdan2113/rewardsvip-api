import { PrismaService, RedisService } from '@app/common';
import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { WebsocketRoomPrefix } from '../live-streams.enum';
import { LiveStreamsGateway } from '../live-streams.gateway';
import { LiveAnalyticsSnapshot, RawStreamInput } from './live-analytics.types';
import {
  buildSnapshot,
  getSnapshot as getSnapshotFromRedis,
  peakKey,
  writeSnapshot as writeSnapshotToRedis,
} from './live-analytics.snapshot';

@Injectable()
export class LiveAnalyticsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
    @Inject(forwardRef(() => LiveStreamsGateway))
    private readonly gateway: LiveStreamsGateway,
  ) {}

  private get redis() {
    return this.redisService.client;
  }

  async collect(nowMs: number, generatedAtIso: string): Promise<LiveAnalyticsSnapshot> {
    const live = await this.prisma.$.liveStream.findMany({
      where: { isLive: true },
      select: {
        id: true,
        slug: true,
        provider: true,
        viewersCount: true,
        updatedAt: true,
        creator: { select: { username: true } },
      },
    });

    const since = new Date(nowMs - 60_000);
    const today = new Date(new Date(nowMs).toISOString().slice(0, 10));

    const rows: RawStreamInput[] = [];
    for (const s of live) {
      const [onsite, loggedIn, chat1m, watchAgg, activeBans, prevPeak] = await Promise.all([
        this.gateway.countRoom(WebsocketRoomPrefix.PRESENCE, s.id),
        this.gateway.countRoom(WebsocketRoomPrefix.WATCH, s.id),
        this.prisma.$.liveStreamMessage.count({
          where: { liveStreamId: s.id, createdAt: { gte: since } },
        }),
        this.prisma.$.liveStreamWatch.aggregate({
          where: { liveStreamId: s.id, date: { gte: today } },
          _sum: { points: true },
          _count: { userId: true },
        }),
        this.prisma.$.liveStreamBan.count({
          where: { liveStreamId: s.id, bannedUntil: { gt: new Date(nowMs) } },
        }),
        this.redis.hget(peakKey(generatedAtIso), s.id).then((v: string | null) => Number(v ?? 0)),
      ]);

      rows.push({
        id: s.id,
        creator: s.creator?.username ?? s.slug,
        provider: s.provider,
        isLive: true,
        updatedAtMs: s.updatedAt.getTime(),
        onsite,
        loggedIn,
        providerViewers: s.viewersCount ?? 0,
        chat1m,
        pointsToday: Number(watchAgg._sum.points ?? 0),
        uniqueViewersToday: watchAgg._count.userId ?? 0,
        activeBans,
        prevPeakToday: prevPeak,
      });
    }

    const snapshot = buildSnapshot(rows, nowMs, generatedAtIso);

    if (snapshot.streams.length) {
      const pk = peakKey(generatedAtIso);
      const pipe = this.redis.pipeline();
      for (const st of snapshot.streams) pipe.hset(pk, st.id, st.peakToday);
      pipe.expire(pk, 172800);
      await pipe.exec();
    }

    return snapshot;
  }

  writeSnapshot(snapshot: LiveAnalyticsSnapshot): Promise<void> {
    return writeSnapshotToRedis(this.redis, snapshot);
  }

  getSnapshot(): Promise<LiveAnalyticsSnapshot | null> {
    return getSnapshotFromRedis(this.redis);
  }
}
