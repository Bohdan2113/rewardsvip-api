import { LiveAnalyticsSnapshot, LiveStreamStat, ProviderSplit, RawStreamInput } from './live-analytics.types';

// Pure snapshot logic + tiny redis (de)serialization. NO Nest, NO gateway, NO
// socket.io imports — so it stays in the infra-free `test/unit/` tier and the
// unit test never transitively loads the gateway.

const STALE_MS = 180_000;

export const SNAPSHOT_KEY = 'live:analytics:current';

export function peakKey(dateIso: string): string {
  return `live:analytics:peak:${dateIso.slice(0, 10)}`;
}

/** Minimal redis surface used here, so this module needs no ioredis import. */
export interface SnapshotRedis {
  set(key: string, value: string, mode: 'EX', ttlSeconds: number): Promise<unknown>;
  get(key: string): Promise<string | null>;
}

/** Pure: assemble a snapshot from already-gathered raw inputs. No I/O, no clock. */
export function buildSnapshot(rows: RawStreamInput[], nowMs: number, generatedAtIso: string): LiveAnalyticsSnapshot {
  const streams: LiveStreamStat[] = rows.map((r) => {
    const anonymous = Math.max(0, r.onsite - r.loggedIn);
    const captureRatio = r.providerViewers > 0 ? r.onsite / r.providerViewers : 0;
    const peakToday = Math.max(r.prevPeakToday, r.onsite);
    const syncStale = r.isLive && nowMs - r.updatedAtMs > STALE_MS;
    return {
      id: r.id,
      creator: r.creator,
      provider: r.provider,
      isLive: r.isLive,
      onsite: r.onsite,
      loggedIn: r.loggedIn,
      anonymous,
      providerViewers: r.providerViewers,
      captureRatio,
      chat1m: r.chat1m,
      pointsToday: r.pointsToday,
      uniqueViewersToday: r.uniqueViewersToday,
      activeBans: r.activeBans,
      peakToday,
      syncStale,
    };
  });

  const sum = (f: (s: LiveStreamStat) => number) => streams.reduce((a, s) => a + f(s), 0);
  const onsite = sum((s) => s.onsite);
  const loggedIn = sum((s) => s.loggedIn);
  const providerViewers = sum((s) => s.providerViewers);

  const providers: Array<'KICK' | 'TWITCH'> = ['KICK', 'TWITCH'];
  const byProvider: ProviderSplit[] = providers.map((provider) => {
    const ps = streams.filter((s) => s.provider === provider);
    return {
      provider,
      activeStreams: ps.length,
      onsite: ps.reduce((a, s) => a + s.onsite, 0),
      providerViewers: ps.reduce((a, s) => a + s.providerViewers, 0),
    };
  });

  return {
    generatedAt: generatedAtIso,
    totals: {
      activeStreams: streams.length,
      onsite,
      loggedIn,
      anonymous: Math.max(0, onsite - loggedIn),
      providerViewers,
      captureRatio: providerViewers > 0 ? onsite / providerViewers : 0,
      peakToday: sum((s) => s.peakToday),
    },
    byProvider,
    streams,
  };
}

export async function writeSnapshot(redis: SnapshotRedis, snapshot: LiveAnalyticsSnapshot): Promise<void> {
  await redis.set(SNAPSHOT_KEY, JSON.stringify(snapshot), 'EX', 120);
}

export async function getSnapshot(redis: SnapshotRedis): Promise<LiveAnalyticsSnapshot | null> {
  const raw = await redis.get(SNAPSHOT_KEY);
  return raw ? (JSON.parse(raw) as LiveAnalyticsSnapshot) : null;
}
