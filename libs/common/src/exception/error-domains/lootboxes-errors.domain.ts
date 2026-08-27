export const LootboxesErrorCodes = {
  LOOTBOX_NOT_FOUND: 'LOOTBOX_NOT_FOUND',
  LOOTBOX_SLUG_ALREADY_EXISTS: 'LOOTBOX_SLUG_ALREADY_EXISTS',
  LOOTBOX_TOTAL_ODDS_SHOULD_BE_100: 'LOOTBOX_TOTAL_ODDS_SHOULD_BE_100',
  LOOTBOX_HISTORY_NOT_FOUND: 'LOOTBOX_HISTORY_NOT_FOUND',
} as const;

export type LootboxesErrorCode = (typeof LootboxesErrorCodes)[keyof typeof LootboxesErrorCodes];
