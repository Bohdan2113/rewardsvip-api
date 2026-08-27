export type TChallengeMetaPayload = {
  chainId: string;
  userId: string;
  claimCount: number;
};

export type TChainMetaPayload = {
  chainId: string;
  userId: string;
  lastComplete: Date;
};
