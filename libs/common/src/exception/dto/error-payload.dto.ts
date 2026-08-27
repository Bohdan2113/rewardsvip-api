import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsObject, IsOptional, Validate, ValidationError } from 'class-validator';
import { ErrorCode, isValidErrorCode } from '../error-registry';

class IsValidErrorCodeConstraint {
  public validate(value: any) {
    return typeof value === 'string' && isValidErrorCode(value);
  }

  public defaultMessage() {
    return 'Code must be a valid registered error code.';
  }
}

class IsStringOrStringArrayConstraint {
  public validate(value: any) {
    return typeof value === 'string' || (Array.isArray(value) && value.every((item) => typeof item === 'string'));
  }

  public defaultMessage() {
    return 'message must be a string or an array of strings';
  }
}

export class ErrorPayload {
  @ApiProperty()
  @Expose()
  @IsOptional()
  @Validate(IsValidErrorCodeConstraint)
  public readonly code?: ErrorCode;

  @ApiProperty()
  @Expose()
  @IsOptional()
  @Validate(IsStringOrStringArrayConstraint)
  @Type(() => String, {
    discriminator: {
      property: '__type',
      subTypes: [
        { value: String, name: 'string' },
        { value: Array, name: 'array' },
      ],
    },
  })
  public readonly message?: string | string[] | ValidationError[];

  @ApiProperty()
  @Expose()
  @IsObject()
  @IsOptional()
  public readonly details?: Record<string, any>;
}
