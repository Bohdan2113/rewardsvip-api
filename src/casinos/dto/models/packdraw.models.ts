export interface PackdrawReferral {
  userId: string;
  username: string;
  image: string;
  wagerAmount: number;
}

export interface PackdrawLeaderboardResponse {
  leaderboard: PackdrawReferral[];
}
