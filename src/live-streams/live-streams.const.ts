import { LiveStreamLeaderboardPeriod } from '@app/common/prisma/.generated/client';
import { DateTimeUnit } from 'luxon';

export const CASINO_KICK_CATEGORY_IDS: number[] = [
  28, // Slots & Casino
  30, // Poker
  7670, // The Four Kings Casino and Slots
  509, // Sports Betting
  10309, // Vegas Infinite by PokerStars
  2380, // Tasty Slot Machine
  2382, // Celebrity Slot Machine
  9665, // Coin Pusher Casino
  5355, // Governor of Poker 3
  3002, // HD Poker: Texas Holdem Casino
  8317, // Casino Boss Simulator
  31, // Dice
  5865, // Poker Club
  3573, // PokerStars VR
  29, // Table Games
  1174, // Prominence Poker
  5137, // Poker Legends: Texas Hold'em Poker Tournaments
  4625, // Blooming Business: Casino
];

export const CASINO_TWITCH_CATEGORY_IDS: string[] = [
  '498566', // Gambling Game
  '488190', // Poker
  '509658', // Virtual Casino
];

export const LEADERBOARD_PERIOD_TO_LUXON_UNIT: Record<Exclude<LiveStreamLeaderboardPeriod, 'CUSTOM'>, DateTimeUnit> = {
  [LiveStreamLeaderboardPeriod.DAILY]: 'day',
  [LiveStreamLeaderboardPeriod.WEEKLY]: 'week',
  [LiveStreamLeaderboardPeriod.MONTHLY]: 'month',
};

// Keep stream DB workers below total pg pool to leave headroom for chats,
// leaderboards, watchpoints, retries, and regular API traffic.
export const STREAMS_TWITCH_UPSERT_DB_CONCURRENCY = 8;
export const STREAMS_KICK_UPSERT_DB_CONCURRENCY = 12;
