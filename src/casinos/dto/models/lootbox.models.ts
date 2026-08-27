export interface LootboxReferral {
  username: string;
  avatar: string;
  totalWagered: number;
}

export interface LootboxLeaderboardResponse {
  data: LootboxReferral[];
}
