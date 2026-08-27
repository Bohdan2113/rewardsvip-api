export interface DuelGPReferral {
  username: string;
  wagered: number;
}

export interface DuelGPLeaderboardResponse {
  entries: DuelGPReferral[];
}
