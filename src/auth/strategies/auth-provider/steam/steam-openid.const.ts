export const OpenId = {
  Params: {
    NS: 'http://specs.openid.net/auth/2.0',
    MODE_CALLBACK: 'id_res',
    MODE_CHECKID_SETUP: 'checkid_setup',
    MODE_CHECK_AUTHENTICATION: 'check_authentication',
    IDENTIFIER_SELECT: 'http://specs.openid.net/auth/2.0/identifier_select',
  },
  QueryKeys: {
    NS: 'openid.ns',
    MODE: 'openid.mode',
    RETURN_TO: 'openid.return_to',
    REALM: 'openid.realm',
    IDENTITY: 'openid.identity',
    CLAIMED_ID: 'openid.claimed_id',
  },
};

export const SteamUrls = {
  OPENID_LOGIN: 'https://steamcommunity.com/openid/login',
  GET_PLAYER_SUMMARIES: 'https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v0002/',
};

export const SteamContentType = 'application/x-www-form-urlencoded';

export const SteamMessages = {
  INVALID_SIGNATURE: 'Invalid Steam signature',
  PROFILE_ERROR: 'Cant fetch steam profile',
};

export const SteamValidation = {
  VALID_RESPONSE: 'is_valid:true',
};

export const SteamApiPaths = {
  GET_PLAYER_SUMMARIES: (apiKey: string, steamId: string) =>
    `${SteamUrls.GET_PLAYER_SUMMARIES}?key=${apiKey}&steamids=${steamId}`,
};

export const OpenIdUrl = (params: URLSearchParams) => `${SteamUrls.OPENID_LOGIN}?${params.toString()}`;
