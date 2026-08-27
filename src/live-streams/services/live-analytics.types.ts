export interface LiveStreamStat {
  id: string;
  creator: string; // creator slug (or creatorId)
  provider: 'KICK' | 'TWITCH';
  isLive: boolean;
  onsite: number; // PRESENCE room size (anon + logged-in)
  loggedIn: number; // WATCH room size
  anonymous: number; // onsite - loggedIn (clamped >= 0)
  providerViewers: number;
  captureRatio: number; // onsite / providerViewers, 0 when providerViewers === 0
  chat1m: number;
  pointsToday: number;
  uniqueViewersToday: number;
  activeBans: number;
  peakToday: number;
  syncStale: boolean; // isLive && (now - updatedAt) > 180_000ms
}

export interface ProviderSplit {
  provider: 'KICK' | 'TWITCH';
  activeStreams: number;
  onsite: number;
  providerViewers: number;
}

export interface LiveAnalyticsSnapshot {
  generatedAt: string;
  totals: {
    activeStreams: number;
    onsite: number;
    loggedIn: number;
    anonymous: number;
    providerViewers: number;
    captureRatio: number;
    peakToday: number;
  };
  byProvider: ProviderSplit[];
  streams: LiveStreamStat[];
}

export interface RawStreamInput {
  id: string;
  creator: string;
  provider: 'KICK' | 'TWITCH';
  isLive: boolean;
  updatedAtMs: number;
  onsite: number;
  loggedIn: number;
  providerViewers: number;
  chat1m: number;
  pointsToday: number;
  uniqueViewersToday: number;
  activeBans: number;
  prevPeakToday: number;
}
