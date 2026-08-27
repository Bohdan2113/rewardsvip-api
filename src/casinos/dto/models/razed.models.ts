export interface RazedReferral {
  username: string;
  referred_by_code: string;
  wagered: string;
}

export interface RazedLeaderboardResponse {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  data: RazedReferral[];
  from: string;
  to: string;
}
