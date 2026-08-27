export const StaffErrorCodes = {
  STAFF_NOT_FOUND: 'STAFF_NOT_FOUND',
  STAFF_ALREADY_EXISTS: 'STAFF_ALREADY_EXISTS',
  STAFF_CANNOT_BE_SELF: 'STAFF_CANNOT_BE_SELF',
} as const;

export type StaffErrorCode = (typeof StaffErrorCodes)[keyof typeof StaffErrorCodes];
