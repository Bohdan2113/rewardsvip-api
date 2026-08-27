import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { AuthPublicService } from '../services/auth.public.service';

@Injectable()
export class SessionInterceptor implements NestInterceptor {
  constructor(private readonly authPublicService: AuthPublicService) {}

  private readonly logger = new Logger(SessionInterceptor.name);

  public async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();

    try {
      if (req.isAuthenticated()) {
        await this.authPublicService.createUserSession(req, res);
      }
    } catch (error) {
      this.logger.error('Cannot create user fingerprint:', error);
    } finally {
      return next.handle();
    }
  }
}
