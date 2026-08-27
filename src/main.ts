// SENTRY
import './sentry';

import { ConfigService, ErrorEngine, IS_WORKER, metricsRegistry } from '@app/common';
import { ForbiddenException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { NextFunction, Request, Response } from 'express';
import session from 'express-session';
import helmet from 'helmet';
import http from 'http';
import { Logger } from 'nestjs-pino';
import passport from 'passport';
import qs from 'qs';
import { AppModule } from './app.module';
import { WebSocketsAdapter } from './websockets/websockets.adapter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    rawBody: true,
    bodyParser: true,
    bufferLogs: true,
    abortOnError: false,
    forceCloseConnections: true,
  });

  ErrorEngine.register(app);
  const config = app.get(ConfigService);

  /** SWAGGER (OPEN API) — non-production only. Never expose the schema in production:
   *  the raw /swagger.json + /swagger.yaml endpoints (and the UI) hand an attacker a full
   *  map of every route and request/response shape. Guarding the whole setup means none of
   *  /swagger, /swagger.json, /swagger.yaml are registered in prod (they 404). */
  if (!config.isProduction()) {
    const swaggerDocument = new DocumentBuilder()
      .setTitle('Rewards VIP API')
      .setVersion(process.env.npm_package_version ?? '1.0.0')
      .addCookieAuth(config.getSessionOptions().name)
      .build();

    SwaggerModule.setup('/swagger', app, SwaggerModule.createDocument(app, swaggerDocument), {
      raw: ['json', 'yaml'],
      jsonDocumentUrl: 'swagger.json',
      yamlDocumentUrl: 'swagger.yaml',
      customfavIcon: '/static/logo.svg',
      customSiteTitle: 'Rewards VIP',
      swaggerUiEnabled: true,
      swaggerOptions: { withCredentials: true, persistAuthorization: true, requestSnippetsEnabled: true },
    });
  }

  /** LOGGER */
  app.useLogger(app.get(Logger));

  /** ROLE SELF-CHECK (2026-06-20 worker-split). The module-eval gate (IS_WORKER,
   * read from process.env before DI exists) must agree with the Joi-validated
   * APP_ROLE. A mismatch means the env was changed after modules evaluated (e.g.
   * APP_ROLE leaked into Doppler and overrode the per-service Cloud Run literal),
   * which would silently re-enable BullMQ workers / ingestion / schedulers on the
   * web service — the exact co-location the split removes. Fail fast. */
  {
    const role = app.get(ConfigService).get('APP_ROLE');
    app
      .get(Logger)
      .log(
        `APP_ROLE=${role} (IS_WORKER=${IS_WORKER}) — ${IS_WORKER ? 'worker: BullMQ workers, schedulers, stream consumers, chat ingestion' : 'web: HTTP + websocket gateway, no background workers'}`,
      );
    if ((role === 'worker') !== IS_WORKER) {
      throw new Error(
        `APP_ROLE mismatch: validated config='${role}' but module-eval IS_WORKER=${IS_WORKER}. ` +
          `The env changed after module evaluation — ensure APP_ROLE is set only as a Cloud Run literal, not in Doppler.`,
      );
    }
  }

  /** CORS */
  app.enableCors(config.getCorsOptions());

  /** STATIC */
  app.useStaticAssets('static', { prefix: '/static', etag: true, maxAge: 60 * 60 * 24 });

  /** PARSERS */
  app.useBodyParser('json', { limit: '5mb' });
  app.useBodyParser('urlencoded', { limit: '5mb', extended: true });

  /** TRANSFORMERS */
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

  /** ADAPTERS */
  app.useWebSocketAdapter(new WebSocketsAdapter(app).connectToRedis());

  /** SESSION STORAGE */
  app.use(cookieParser(config.get('SESSION_SECRET')));
  app.use(session(config.getSessionOptions(true)));

  /** PASSPORT AUTH */
  app.use(passport.initialize());
  app.use(passport.session());

  app.use(async (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (
        !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase()) &&
        typeof req.isAuthenticated === 'function' &&
        req.isAuthenticated()
      ) {
        const requestOrigin = req.header('origin') ?? req.header('referer');

        if (!(await config.isTrustedRequestOrigin(requestOrigin))) {
          throw new ForbiddenException({ code: 'AUTH_CSRF_ORIGIN_NOT_PERMITTED' });
        }
      }

      next();
    } catch (error) {
      next(error);
    }
  });

  /** ADDITIONAL MIDDLEWARES */
  app.use(compression());
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  /** DO NOT REMOVE TRUST PROXY FOR CROSS-DOMAIN COOKIES TO WORK CORRECTLY */
  app.set('json spaces', 2);
  app.set('trust proxy', true);
  app.set('query parser', (str: string) => qs.parse(str, { decoder: (val, def) => decodeURIComponent(def(val)) }));

  /** EXCEPTIONS */
  process.on('uncaughtException', (error) => app.get(Logger).error(error));
  process.on('unhandledRejection', (error) => app.get(Logger).error(error));

  if (config.get('NODE_ENV') !== 'development') {
    app.enableShutdownHooks();
  }

  await app.listen(config.get('PORT'), '0.0.0.0');

  /** METRICS — Prometheus exposition on a dedicated port, scraped by the GMP
   * collector sidecar. Must bind 0.0.0.0 (not loopback): Cloud Run sidecars run
   * in a separate network namespace and cannot reach a 127.0.0.1-bound port, so
   * the collector scrapes the app over 0.0.0.0:<port>. This is still never
   * reachable from the internet — Cloud Run only ingresses the application port
   * (4000), never METRICS_PORT — so it needs no auth. */
  const metricsServer = http.createServer((req, res) => {
    // Dedicated internal metrics port (not internet-ingressed): serve the
    // registry for any request path. Avoids path-matching fragility with the
    // collector's scrape URL (e.g. trailing slash).
    metricsRegistry
      .metrics()
      .then((body: string) => {
        res.setHeader('Content-Type', metricsRegistry.contentType);
        res.end(body);
      })
      .catch((error: unknown) => {
        app.get(Logger).error(error);
        res.statusCode = 500;
        res.end();
      });
  });
  const metricsPort = app.get(ConfigService).get('METRICS_PORT');
  metricsServer.on('error', (error) => app.get(Logger).error(`metrics server error: ${String(error)}`));
  metricsServer.on('listening', () => app.get(Logger).log(`metrics server listening on 0.0.0.0:${metricsPort}`));
  metricsServer.listen(metricsPort, '0.0.0.0');

  const closeMetricsServer = () => metricsServer.close();
  process.once('SIGTERM', closeMetricsServer);
  process.once('SIGINT', closeMetricsServer);
}

bootstrap();
