import { Validate, ValidationArguments, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

interface AtLeastOneDefinedOptions<DTO> {
  fields: (keyof DTO)[];
  message?: string;
}

export function AtLeastOneDefined<DTO>(options: AtLeastOneDefinedOptions<DTO>) {
  @ValidatorConstraint({ name: 'AtLeastOneDefined', async: false })
  class AtLeastOneDefinedConstraint implements ValidatorConstraintInterface {
    validate(_: unknown, args: ValidationArguments) {
      const object = args.object as Record<string, unknown>;
      return options.fields.some((field) => !!object[field as string]);
    }

    defaultMessage() {
      return (
        options.message || `You need to specify at least one of the following fields: ${options.fields.join(', ')}`
      );
    }
  }

  return function (target: Function) {
    Validate(AtLeastOneDefinedConstraint, {
      message: options.message,
    })(target.prototype, '___atLeastOneField' + Math.random());
  };
}
