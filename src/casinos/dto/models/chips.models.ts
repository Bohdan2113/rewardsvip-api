export interface ChipsPlayer {
  id: string;
  username: string;
  avatar: string;
}

export interface ChipsLeaderboardEntry {
  player: ChipsPlayer;
  wagered: number;
}

export interface ChipsLeaderboardResponse extends Array<ChipsLeaderboardEntry> {}
