export interface CsgoGemReferral {
  steamID: string;
  userID: string;
  username: string;
  wagered: number;
}

export interface CsgoGemLeaderboardResponse {
  leaderboard: CsgoGemReferral[];
}
