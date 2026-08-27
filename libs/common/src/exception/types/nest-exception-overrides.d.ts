import { HttpException, HttpExceptionOptions } from '@nestjs/common';
import { ErrorPayload } from '../dto/error-payload.dto';

abstract class ExceptionConstructor extends HttpException {
  constructor(payload: ErrorPayload, descriptionOrOptions?: string | HttpExceptionOptions);
  constructor(message?: string, descriptionOrOptions?: string | HttpExceptionOptions);
}

abstract class ValidationErrorConstructor extends ExceptionConstructor {
  constructor(payload: string[] | ErrorPayload);
}

declare module '@nestjs/common' {
  class BadRequestException extends ValidationErrorConstructor {}
  class UnauthorizedException extends ExceptionConstructor {}
  class ForbiddenException extends ExceptionConstructor {}
  class NotFoundException extends ExceptionConstructor {}
  class MethodNotAllowedException extends ExceptionConstructor {}
  class NotAcceptableException extends ExceptionConstructor {}
  class RequestTimeoutException extends ExceptionConstructor {}
  class ConflictException extends ExceptionConstructor {}
  class GoneException extends ExceptionConstructor {}
  class HttpVersionNotSupportedException extends ExceptionConstructor {}
  class PayloadTooLargeException extends ExceptionConstructor {}
  class UnsupportedMediaTypeException extends ExceptionConstructor {}
  class UnprocessableEntityException extends ExceptionConstructor {}
  class InternalServerErrorException extends ExceptionConstructor {}
  class NotImplementedException extends ExceptionConstructor {}
  class BadGatewayException extends ExceptionConstructor {}
  class ServiceUnavailableException extends ExceptionConstructor {}
  class GatewayTimeoutException extends ExceptionConstructor {}
}

export {};
