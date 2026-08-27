export interface OpduelReferral {
  slug: string;
  username: string;
  wageredUsd: string;
}

export interface OpduelReferralsResponse {
  take: number;
  page: number;
  total: number;
  totalPages: number;
  data: OpduelReferral[];
}
