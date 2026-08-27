import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Request, Response } from 'express';
import { Histogram } from 'prom-client';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { metricsRegistry } from './metrics.registry';

const httpRequestDuration = new Histogram({
  name: 'http_server_request_duration_seconds',
  help: 'HTTP server request duration in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  registers: [metricsRegistry],
});

/**
 * RED (Rate/Errors/Duration) for HTTP. Uses the matched ROUTE TEMPLATE
 * (e.g. /users/:id), never the raw URL, to keep label cardinality bounded.
 * Skips non-HTTP execution contexts (socket.io / ws).
 */
@Injectable()
export class HttpMetricsInterceptor implements NestInterceptor {
  public intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();
    const end = httpRequestDuration.startTimer({ method: req.method });

    const observe = () => end({ route: req.route?.path ?? 'unknown', status_code: res.statusCode });

    return next.handle().pipe(tap({ next: observe, error: observe }));
  }
}
