/**
 * Defensive upper bound on how many leaderboard rows a single provider sync will
 * accumulate in memory before it stops paginating. Real affiliate leaderboards are
 * far smaller than this; hitting the cap means an upstream returned an implausible
 * page count, and it guards the high-concurrency (1000) sync worker against
 * unbounded-heap growth. When the cap is reached the sync logs a warning and pushes
 * what it has rather than growing the array without bound.
 */
export const MAX_SYNC_WAGER_RECORDS = 100_000;
