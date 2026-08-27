import { ValidationError } from 'class-validator';

export function flattenValidationErrors(errors: ValidationError[]): string[] {
  return errors.flatMap((error) => {
    if (error.constraints) {
      return Object.values(error.constraints);
    }
    return [];
  });
}
