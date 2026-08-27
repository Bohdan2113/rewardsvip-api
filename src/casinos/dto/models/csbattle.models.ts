export interface CSBattleReferral {
  uuid: string;
  username: string;
  wager: number;
  avatar: string;
  rank: number;
}

export interface CSBattleLeaderboardResponse {
  users: CSBattleReferral[];
}
