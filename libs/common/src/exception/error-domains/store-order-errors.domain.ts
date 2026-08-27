export const StoreOrderErrorCodes = {
  STORE_ORDER_NOT_FOUND: 'STORE_ORDER_NOT_FOUND',
  STORE_ORDER_CANCELLED: 'STORE_ORDER_CANCELLED',
  STORE_ORDER_NOT_UPDATE: 'STORE_ORDER_NOT_FOUND_OR_CANNOT_BE_UPDATED',
} as const;

export type StoreOrderErrorCode = (typeof StoreOrderErrorCodes)[keyof typeof StoreOrderErrorCodes];
