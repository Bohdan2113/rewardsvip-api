import { describe, expect, it } from 'vitest';

// Imports ONLY the pure snapshot module (types + pure fns) — never the service
// or the gateway, so this stays in the infra-free unit tier.
import { buildSnapshot, getSnapshot, writeSnapshot } from '../../src/live-streams/services/live-analytics.snapshot';

const at = '2026-06-18T20:00:00.000Z';
const nowMs = Date.parse(at);

const base = {
  id: 's1',
  creator: 'felschy',
  provider: 'KICK' as const,
  isLive: true,
  updatedAtMs: nowMs,
  onsite: 100,
  loggedIn: 40,
  providerViewers: 250,
  chat1m: 12,
  pointsToday: 500,
  uniqueViewersToday: 80,
  activeBans: 1,
  prevPeakToday: 90,
};

describe('buildSnapshot', () => {
  it('derives anonymous, capture ratio, and peak per stream', () => {
    const snap = buildSnapshot([base], nowMs, at);
    const s = snap.streams[0];
    expect(s.anonymous).toBe(60);
    expect(s.captureRatio).toBeCloseTo(0.4);
    expect(s.peakToday).toBe(100);
    expect(s.syncStale).toBe(false);
  });

  it('clamps anonymous at 0 and ratio at 0 when provider count is 0', () => {
    const snap = buildSnapshot([{ ...base, onsite: 30, loggedIn: 50, providerViewers: 0 }], nowMs, at);
    expect(snap.streams[0].anonymous).toBe(0);
    expect(snap.streams[0].captureRatio).toBe(0);
  });

  it('flags sync stale when isLive and updatedAt older than 3 minutes', () => {
    const snap = buildSnapshot([{ ...base, updatedAtMs: nowMs - 200_000 }], nowMs, at);
    expect(snap.streams[0].syncStale).toBe(true);
  });

  it('aggregates totals and per-provider split', () => {
    const snap = buildSnapshot(
      [
        base,
        {
          ...base,
          id: 's2',
          creator: 'mira',
          provider: 'TWITCH',
          onsite: 20,
          loggedIn: 10,
          providerViewers: 50,
          prevPeakToday: 5,
        },
      ],
      nowMs,
      at,
    );
    expect(snap.totals.activeStreams).toBe(2);
    expect(snap.totals.onsite).toBe(120);
    expect(snap.totals.providerViewers).toBe(300);
    expect(snap.totals.captureRatio).toBeCloseTo(0.4);
    expect(snap.byProvider.find((p) => p.provider === 'TWITCH')!.onsite).toBe(20);
    expect(snap.generatedAt).toBe(at);
  });
});

describe('snapshot persistence', () => {
  it('writes and reads the snapshot via redis', async () => {
    const store = new Map<string, string>();
    const fakeRedis = {
      set: async (k: string, v: string) => {
        store.set(k, v);
      },
      get: async (k: string) => store.get(k) ?? null,
    };
    const snap = buildSnapshot([], nowMs, at);
    await writeSnapshot(fakeRedis as any, snap);
    expect(await getSnapshot(fakeRedis as any)).toEqual(snap);
  });
});
