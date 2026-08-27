export const EventErrorCodes = {
  EVENT_NOT_FOUND: 'EVENT_NOT_FOUND',
  EVENT_ENDED: 'EVENT_ENDED',
  ALREADY_JOINED_TO_EVENT: 'ALREADY_JOINED_TO_EVENT',
  YOU_ARE_NOT_ON_THE_EVENT: 'YOU_ARE_NOT_ON_THE_EVENT',
  CANNOT_JOIN_TO_YOURSELF_EVENT: 'CANNOT_JOIN_TO_YOURSELF_EVENT',
} as const;

export type EventErrorCode = (typeof EventErrorCodes)[keyof typeof EventErrorCodes];
