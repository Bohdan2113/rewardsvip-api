export interface CsgoBigReferral {
  id: string;
  name: string;
  img: string;
  wagerTotal: number;
  totalDeposits: number;
}

export interface CsgoBigReferralsResponse {
  results: CsgoBigReferral[];
}
