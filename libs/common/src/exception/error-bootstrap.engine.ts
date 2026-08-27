import { NestExpressApplication } from '@nestjs/platform-express';
import { validateRegistry } from './error-registry';
import { HttpExceptionFilter } from './filters/http-exception.filter';

export class ErrorEngine {
  static register(app: NestExpressApplication) {
    validateRegistry();
    app.useGlobalFilters(new HttpExceptionFilter());
  }
}
