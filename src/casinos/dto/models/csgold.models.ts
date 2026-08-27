export interface CsgoldReferral {
  username: string;
  isAnon: boolean;
  totalAmount: number;
  avatar: string;
}

export interface CsgoldLeaderboardResponse {
  success: boolean;
  data: CsgoldReferral[];
}
