export interface GamdomWagerData {
  month: string;
  total_wager_usd: number;
}

export interface GamdomReferral {
  user_id: number;
  username: string;
  wager_data: GamdomWagerData[];
}

export interface GamdomReferralsResponse {
  success: boolean;
  data: GamdomReferral[];
}
