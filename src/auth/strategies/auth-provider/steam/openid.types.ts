import { Request } from 'express';

export type SteamStrategyConfig = {
  apiKey: string;
  appOrigin: string;
  returnUrl: string;
  realm: string;
};

export type SteamAuthUser = {
  steamId: string;
  avatar: string;
  username: string;
  uniqueKey: string;
};

export interface OpenIdParams {
  'openid.ns': string;
  'openid.mode': string;
  'openid.op_endpoint': string;
  'openid.claimed_id': string;
  'openid.identity': string;
  'openid.return_to': string;
  'openid.response_nonce': string;
  'openid.assoc_handle': string;
  'openid.signed': string;
  'openid.sig': string;
  [key: string]: string;
}

export type SteamAuthenticatedRequest = {
  user: SteamAuthUser;
  query: OpenIdParams;
} & Request;
