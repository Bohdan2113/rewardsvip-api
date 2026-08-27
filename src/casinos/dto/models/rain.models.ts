export interface RainReferral {
  id: string;
  username: string;
  wagered: number;
  avatar: string;
}

export interface RainLeaderboardResponse {
  results: RainReferral[];
}
