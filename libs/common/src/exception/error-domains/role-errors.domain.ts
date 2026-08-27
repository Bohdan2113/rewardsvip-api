export const RoleErrorCodes = {
  UNKNOWN_ROLE: 'ROLE_UNKNOWN',
  ROLE_NOT_PERMITTED: 'ROLE_NOT_PERMITTED',
  PERMISSION_NOT_PERMITTED: 'PERMISSION_NOT_PERMITTED',
} as const;

export type RoleErrorCode = (typeof RoleErrorCodes)[keyof typeof RoleErrorCodes];
