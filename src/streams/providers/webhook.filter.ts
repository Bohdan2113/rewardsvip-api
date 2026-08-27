import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { SentryExceptionCaptured } from '@sentry/nestjs';
import { Response } from 'express';

@Catch(HttpException)
export class WebhookFilter implements ExceptionFilter {
  private readonly logger = new Logger(WebhookFilter.name);

  @SentryExceptionCaptured()
  public async catch(exception: HttpException, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    this.logger.error(`Webhook error: ${exception.message}`, exception);
    return response.sendStatus(HttpStatus.OK);
  }
}
