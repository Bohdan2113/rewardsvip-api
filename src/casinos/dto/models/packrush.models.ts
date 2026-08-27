export interface PackrushReferral {
  username: string;
  volumeInCents: number;
}

export interface PackrushLeaderboardResponse {
  data: PackrushReferral[];
}
