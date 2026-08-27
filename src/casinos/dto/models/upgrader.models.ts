export interface UpgraderUser {
  id: string;
  username: string;
  avatar: string;
}

export interface UpgraderWager {
  user: UpgraderUser;
  wager: number;
}

export interface UpgraderLeaderboardResponse {
  data: {
    summarizedBets: UpgraderWager[];
  };
}
