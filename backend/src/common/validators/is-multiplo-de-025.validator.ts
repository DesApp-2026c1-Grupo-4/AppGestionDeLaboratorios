import { registerDecorator, ValidationOptions } from 'class-validator';

export function IsMultiploDe025(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isMultiploDe025',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: any) {
          return (
            typeof value === 'number' &&
            Number.isFinite(value) &&
            value % 0.25 === 0
          );
        },
        defaultMessage() {
          return `La cantidad debe ser múltiplo de 0.25`;
        },
      },
    });
  };
}
