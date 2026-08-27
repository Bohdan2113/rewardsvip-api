export interface CSGOWinUser {
  uuid: string;
  wagered: number;
  username: string;
}

export interface CSGOWinLeaderboard {
  users: CSGOWinUser[];
}

export interface CSGOWinLeaderboardResponse {
  leaderboards: CSGOWinLeaderboard[];
}
