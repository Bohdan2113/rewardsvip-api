import { Timestamp } from 'firebase/firestore';

export interface ShuffleReferralsResponse {
  deposit: number;
  username: string;
  wagerPnl: number;
  withdrawal: number;
  wagerAmount: number;
  campaignCode: string;
  lifetimeWagered: number;
}

export interface ShuffleChatRoomsMessage {
  uid: string;
  username: string;
  text: string;
  timestamp: Timestamp;
}
