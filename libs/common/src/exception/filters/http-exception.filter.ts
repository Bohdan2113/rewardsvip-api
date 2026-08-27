import { ArgumentsHost, BadRequestException, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { ValidationError, validateSync } from 'class-validator';
import { Response } from 'express';
import { ErrorPayload } from '../dto/error-payload.dto';
import { ProcessException, ValidationResponse } from '../types/system.type';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (!response.headersSent) {
      const { payload } = this.processException(exception, exception.getResponse());
      response.status(exception.getStatus()).json({ statusCode: exception.getStatus(), ...payload });
    }
  }

  private processException(exception: HttpException, response: unknown): ProcessException {
    if (exception instanceof BadRequestException && this.isValidationError(response)) {
      return { payload: this.handleValidationError(response as ValidationResponse) };
    }

    if (this.isErrorPayload(response)) {
      const errorPayload = plainToInstance(ErrorPayload, response, { excludeExtraneousValues: true });
      const errors = validateSync(errorPayload, { forbidUnknownValues: false });
      if (errors.length === 0) {
        return {
          payload: {
            message: errorPayload.message,
            code: errorPayload.code,
            details: errorPayload.details,
          },
        };
      }

      return {
        payload: {
          message: 'Invalid error payload format',
          code: 'SYSTEM_VALIDATION_ERROR',
          details: errors.map((error) => ({
            property: error.property,
            constraints: error.constraints,
          })),
        },
      };
    }

    if (typeof response === 'string') {
      return {
        payload: { message: response },
      };
    }

    return { payload: { message: 'An error occurred' } };
  }

  private isValidationError(response: unknown): boolean {
    if (typeof response !== 'object' || response === null || !('message' in response)) {
      return false;
    }

    const { message } = response as ValidationResponse;
    return (
      Array.isArray(message) &&
      (message.length === 0 || message.every((item) => typeof item === 'string' || item instanceof ValidationError))
    );
  }

  private handleValidationError(response: ValidationResponse): ErrorPayload {
    const validationErrors = response.message;
    return {
      message: validationErrors.length > 0 ? validationErrors : ['Validation failed'],
      code: 'SYSTEM_VALIDATION_ERROR',
    };
  }

  private isErrorPayload(response: unknown): boolean {
    return typeof response === 'object' && response !== null;
  }
}
