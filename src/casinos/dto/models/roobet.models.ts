export interface RoobetReferral {
  uid: string;
  username: string;
  weightedWagered: string;
}

export interface RoobetReferralsResponse {
  data: RoobetReferral[];
}
