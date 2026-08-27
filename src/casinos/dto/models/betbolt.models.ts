export interface BetBoltReferral {
  id: string;
  username: string;
  wagered: number;
}

export interface BetBoltLeaderboardResponse {
  data: BetBoltReferral[];
}
