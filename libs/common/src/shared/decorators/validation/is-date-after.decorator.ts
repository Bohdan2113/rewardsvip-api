import {
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  registerDecorator,
} from 'class-validator';
import { DateTime } from 'luxon';

interface IsDateAfterOptions extends ValidationOptions {
  dateFormat?: string;
}

@ValidatorConstraint({ name: 'IsDateAfter', async: false })
class IsDateAfterConstraint implements ValidatorConstraintInterface {
  validate(value: string | null | undefined | Date, args: ValidationArguments): boolean {
    const [property, dateFormat] = args.constraints;
    const comparedDateValue = property ? (args.object as Record<string, string | Date>)[property] : undefined;
    if (value === undefined || value === null) {
      return true;
    }
    const dateToValidate =
      value instanceof Date
        ? DateTime.fromJSDate(value).toUTC()
        : dateFormat
          ? DateTime.fromFormat(value, dateFormat, { zone: 'utc' })
          : DateTime.fromISO(value, { zone: 'utc' });

    if (!dateToValidate.isValid) {
      return false;
    }
    let comparisonDate: DateTime;

    if (comparedDateValue) {
      comparisonDate =
        comparedDateValue instanceof Date
          ? DateTime.fromJSDate(comparedDateValue).toUTC()
          : dateFormat
            ? DateTime.fromFormat(comparedDateValue, dateFormat, {
                zone: 'utc',
              })
            : DateTime.fromISO(comparedDateValue, { zone: 'utc' });

      if (!comparisonDate.isValid) {
        return false;
      }
    } else {
      comparisonDate = DateTime.utc();
    }
    return dateToValidate > comparisonDate;
  }

  defaultMessage(args: ValidationArguments): string {
    const [property] = args.constraints;
    const propertyName = args.property;

    if (property) {
      return `${propertyName} must be a date after ${property}`;
    } else {
      return `${propertyName} must be a date in the future`;
    }
  }
}

/**
 * Custom decorator to validate that a date property is after another date property or the current date.
 * @param property - The property name to compare against. If undefined, compares with the current date.
 * @param validationOptions - Optional validation options, including custom error messages and date formats.
 */
export function IsDateAfter(property?: string, validationOptions?: IsDateAfterOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [property, validationOptions?.dateFormat],
      validator: IsDateAfterConstraint,
    });
  };
}
