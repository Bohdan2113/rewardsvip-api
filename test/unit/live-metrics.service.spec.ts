import { describe, expect, it } from 'vitest';

import { LiveMetricsService } from '../../src/live-streams/services/live-metrics.service';

const svc = new LiveMetricsService({ gcpProjectId: 'prod-rewards-vip', liveMetricsEnabled: true } as any);
const at = '2026-06-18T20:00:00.000Z';
const snap = {
  generatedAt: at,
  totals: {
    activeStreams: 1,
    onsite: 100,
    loggedIn: 40,
    anonymous: 60,
    providerViewers: 250,
    captureRatio: 0.4,
    peakToday: 100,
  },
  byProvider: [
    { provider: 'KICK', activeStreams: 1, onsite: 100, providerViewers: 250 },
    { provider: 'TWITCH', activeStreams: 0, onsite: 0, providerViewers: 0 },
  ],
  streams: [
    {
      id: 's1',
      creator: 'felschy',
      provider: 'KICK',
      isLive: true,
      onsite: 100,
      loggedIn: 40,
      anonymous: 60,
      providerViewers: 250,
      captureRatio: 0.4,
      chat1m: 0,
      pointsToday: 0,
      uniqueViewersToday: 0,
      activeBans: 0,
      peakToday: 100,
      syncStale: false,
    },
  ],
} as any;

describe('LiveMetricsService.toTimeSeries', () => {
  it('emits onsite/logged_in/provider per stream and active_streams per provider', () => {
    const ts = svc.toTimeSeries(snap, Date.parse(at) / 1000, 'prod-rewards-vip');
    const types = ts.map((t) => t.metric.type);
    expect(types).toContain('custom.googleapis.com/live/onsite_viewers');
    expect(types).toContain('custom.googleapis.com/live/logged_in_viewers');
    expect(types).toContain('custom.googleapis.com/live/provider_viewers');
    expect(types.filter((t) => t === 'custom.googleapis.com/live/active_streams').length).toBe(2);
    const onsite = ts.find((t) => t.metric.type.endsWith('onsite_viewers'))!;
    expect(onsite.metric.labels).toEqual({ creator: 'felschy', provider: 'KICK' });
    expect(onsite.points[0].value.int64Value).toBe(100);
    expect(onsite.resource.labels.project_id).toBe('prod-rewards-vip');
  });
});
