export interface CsgoEmpireRefferal {
  avatar: string;
  level: number;
  name: string;
  user_id: string;
  user_badges: [];
  steam_id: number | null;
  referral_since: number;
  last_seen: number;
  total_wagered: string;
  total_commission: string;
  commission_percent: string;
  is_depositor: false;
}

export interface StakeReferralsResponse {
  success: boolean;
  total: number;
  last_page: number;
  per_page: number;
  current_page: number;
  data: CsgoEmpireRefferal[];
}
