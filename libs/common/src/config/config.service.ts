import { createClient, RedisClientOptions } from '@keyv/redis';
import { HttpModuleOptions } from '@nestjs/axios';
import { BadRequestException, Inject, Injectable, Logger } from '@nestjs/common';
import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { ConfigService as GlobalConfigService, Path, PathValue } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { RedisStore } from 'connect-redis';
import crypto from 'crypto';
import { CookieOptions, SessionOptions } from 'express-session';
import { ProfanityCheckerConfig, SeverityLevel } from 'glin-profanity';
import http from 'http';
import https from 'https';
import { RedisOptions } from 'ioredis';
import { Params } from 'nestjs-pino';
import { Pool } from 'pg';
import UserAgent from 'user-agents';
import { UserRole } from '../prisma/.generated/client';
import { PrismaClientOptions } from '../prisma/.generated/internal/prismaNamespace';
import { PrismaService } from '../prisma/prisma.service';
import { AppEnvSchema } from './config.interface';

@Injectable()
export class ConfigService extends GlobalConfigService<AppEnvSchema, true> {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {
    super();
  }

  private readonly logger = new Logger(ConfigService.name);

  private readonly corsOrigins: string[] = [
    new URL(this.get('APP_BE_ORIGIN')).origin,
    new URL(this.get('APP_FE_ORIGIN')).origin,
    new URL(this.get('APP_FE_ORIGIN_ADMIN')).origin,
    new URL(this.get('APP_FE_LANDING_ORIGIN')).origin,
  ];

  public get<T = AppEnvSchema, P extends Path<T> = any, R = PathValue<T, P>>(key: P): R {
    return super.get<T, P, R>(key, { infer: true });
  }

  public isProduction(): boolean {
    return super.get('NODE_ENV', { infer: true }) === 'production';
  }

  public isDevelopment(): boolean {
    return super.get('NODE_ENV', { infer: true }) === 'development';
  }

  public isWorker(): boolean {
    return super.get('APP_ROLE', { infer: true }) === 'worker';
  }

  public isWeb(): boolean {
    return !this.isWorker();
  }

  get gcpProjectId(): string {
    // GOOGLE_CLOUD_PROJECT is set automatically by Cloud Run.
    return process.env.GOOGLE_CLOUD_PROJECT ?? process.env.GCP_PROJECT_ID ?? '';
  }

  get liveMetricsEnabled(): boolean {
    // Off in local dev (no creds); enabled in stage/prod via env.
    return process.env.LIVE_METRICS_ENABLED === 'true';
  }

  get dbPoolMetricsEnabled(): boolean {
    // Emit pg connection-pool gauges to Cloud Monitoring; off in local dev.
    return process.env.DB_POOL_METRICS_ENABLED === 'true';
  }

  get databasePoolSize(): number {
    return this.get('DATABASE_POOL_SIZE');
  }

  // The pg pool backing Prisma's driver adapter, held so pool saturation
  // (open/busy/idle/waiting) is observable — see PrismaPoolMetricsService.
  // Created in getPrismaOptions() (called once when PrismaService is built).
  private _dbPool?: Pool;
  public get dbPool(): Pool | undefined {
    return this._dbPool;
  }

  public getAxiosOptions(): Pick<HttpModuleOptions, 'headers' | 'httpAgent' | 'httpsAgent' | 'timeout'> {
    return {
      timeout: 60000,
      headers: { 'User-Agent': new UserAgent().toString() },

      httpAgent: new http.Agent({ keepAlive: true }),
      httpsAgent: new https.Agent({ keepAlive: true }),
    };
  }

  public getPrismaOptions(): PrismaClientOptions {
    // Build the pg pool explicitly and reuse the instance so its live stats are
    // observable (PrismaPg stores a passed Pool as its external pool and reuses
    // it on connect()). Behaviour is otherwise identical to passing a config.
    this._dbPool = new Pool({
      min: this.get('DATABASE_POOL_SIZE'),
      max: this.get('DATABASE_POOL_SIZE'),

      keepAlive: true,
      connectionString: this.get('DATABASE_URL'),

      idle_in_transaction_session_timeout: 30_000,
      options: '-c random_page_cost=1.1 -c seq_page_cost=1.0 -c work_mem=32MB -c temp_buffers=16MB',
    });

    return {
      adapter: new PrismaPg(this._dbPool),

      log: ['info', 'warn', 'error'],
      omit: { user: { password: true } },
      transactionOptions: { maxWait: 5_000, timeout: 10_000 },
    };
  }

  /** @deprecated */
  public getRedisOptions(): RedisClientOptions {
    const connectionUrl = new URL(this.get('REDIS_URL'));

    const opts: RedisClientOptions = {
      username: connectionUrl.username.length ? String(connectionUrl.username) : undefined,
      password: connectionUrl.password.length ? String(connectionUrl.password) : undefined,

      RESP: 3,
      pingInterval: 5000,

      socket: {
        host: connectionUrl.hostname.length ? String(connectionUrl.hostname) : undefined,
        path: connectionUrl.pathname.length ? String(connectionUrl.pathname) : undefined,
        port: connectionUrl.port.length ? Number(connectionUrl.port) : undefined,

        keepAlive: true,
        connectTimeout: 10000,
        reconnectStrategy: (retries) => Math.min(retries * 100, 5000),
      },
    };

    if (connectionUrl.protocol === 'rediss:' && typeof opts.socket !== 'undefined') {
      Object.assign<typeof opts.socket, typeof opts.socket>(opts.socket, { tls: true });
    }
    if (connectionUrl.protocol === 'redis:' && typeof opts.socket !== 'undefined') {
      Object.assign<typeof opts.socket, typeof opts.socket>(opts.socket, { tls: false });
    }

    return opts;
  }

  /** @deprecated */
  public getIoRedisOptions(): RedisOptions {
    const connectionUrl = new URL(this.get('REDIS_URL'));

    return {
      host: connectionUrl.hostname.length ? String(connectionUrl.hostname) : undefined,
      path: connectionUrl.pathname.length ? String(connectionUrl.pathname) : undefined,
      port: connectionUrl.port.length ? Number(connectionUrl.port) : undefined,

      username: connectionUrl.username.length ? String(connectionUrl.username) : undefined,
      password: connectionUrl.password.length ? String(connectionUrl.password) : undefined,

      tls: connectionUrl.protocol === 'rediss:' ? {} : undefined,

      keepAlive: 5000,
      connectTimeout: 10000,
      socketTimeout: 30000,
      autoResubscribe: true,
      enableReadyCheck: false,
      maxRetriesPerRequest: null,

      reconnectOnError: () => true,
      retryStrategy: (retries) => Math.min(retries * 100, 5000),
    };
  }

  private getOrigin(value: string | undefined): string | undefined {
    if (!value) {
      return undefined;
    }

    try {
      return new URL(value).origin;
    } catch {
      return undefined;
    }
  }

  private isDevelopmentOrigin(origin: string): boolean {
    const request = new URL(origin);

    return !this.isProduction() && ['localhost', '127.0.0.1', '[::1]'].includes(request.hostname);
  }

  public async isTrustedRequestOrigin(value: string | undefined): Promise<boolean> {
    const origin = this.getOrigin(value);

    if (!origin) {
      return false;
    }

    if (this.corsOrigins.includes(origin) || this.isDevelopmentOrigin(origin)) {
      return true;
    }

    const customDomain = await this.prisma.$.user.findFirst({
      select: { id: true },
      where: {
        customDomain: { equals: origin, mode: 'insensitive' },
        isApproved: true,
        isDeleted: false,
        roles: { has: UserRole.CREATOR },
      },
    });

    return Boolean(customDomain);
  }

  public getCorsOptions() {
    return {
      credentials: true,

      allowedHeaders: ['Authorization', 'Content-Type', 'As-Creator-Id', 'X-Requested-With'],
      methods: ['CONNECT', 'DELETE', 'GET', 'HEAD', 'OPTIONS', 'PATCH', 'POST', 'PUT', 'TRACE'],

      origin: async (origin: string | undefined, callback) => {
        if (!origin) {
          return callback(null, true);
        }

        if (await this.isTrustedRequestOrigin(origin)) {
          return callback(null, origin);
        }

        return callback(new BadRequestException({ message: 'Domain is not allowed by CORS' }));
      },
    } satisfies CorsOptions;
  }

  private getBaseCookiesOptions() {
    return {
      path: '/',
      httpOnly: true,
      priority: 'high',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    } satisfies Pick<CookieOptions, 'path' | 'httpOnly' | 'priority' | 'maxAge'>;
  }

  public getCookiesOptions() {
    const secure = !this.isDevelopment();

    return {
      ...this.getBaseCookiesOptions(),
      secure,
      partitioned: secure,
      sameSite: secure ? 'none' : 'lax',
    } satisfies CookieOptions;
  }

  public getSessionCookiesOptions() {
    const secure = this.isDevelopment() ? 'auto' : true;

    return {
      ...this.getBaseCookiesOptions(),
      secure,
      partitioned: secure === true,
      sameSite: secure === true ? 'none' : 'lax',
    } satisfies CookieOptions;
  }

  public getSessionOptions(connect: boolean = false): SessionOptions {
    const client = createClient({ url: this.get('REDIS_URL') });

    if (connect) {
      client.on('error', (err) => this.logger.error(err)).connect();
    }

    return {
      proxy: true,
      rolling: true,
      resave: false,
      saveUninitialized: false,

      secret: this.get<string>('SESSION_SECRET'),
      store: new RedisStore({ client, disableTTL: false }),

      cookie: this.getSessionCookiesOptions(),
      name: `auth_token_${crypto.createHash('md5').update(JSON.stringify(this.getSessionCookiesOptions())).digest('hex')}`,
    };
  }

  public getProfanityOptions(): ProfanityCheckerConfig {
    return {
      caseSensitive: false,
      wordBoundaries: true,
      allowObfuscatedMatch: false,

      detectLeetspeak: true,
      normalizeUnicode: false,
      leetspeakLevel: 'moderate',

      severityLevels: true,
      enableContextAware: true,
      minSeverity: SeverityLevel.FUZZY,

      autoReplace: true,
      replaceWith: '🤬',

      cacheResults: true,
      allLanguages: false,
      languages: ['english', 'russian'],
    };
  }

  public getLoggerModuleConfig(): Params {
    return {
      pinoHttp: {
        genReqId: (req, res) => {
          const headers = (req as unknown as { headers: Record<string, string | string[] | undefined> }).headers;
          const header = headers['x-request-id'];
          const id = (Array.isArray(header) ? header[0] : header) || crypto.randomUUID();
          res.setHeader('x-request-id', id);
          return id;
        },
        redact: {
          paths: [
            '*.headers.authorization',
            '*.headers.Authorization',
            '*.headers.cookie',
            '*.headers.Cookie',

            '*.accessToken',
            '*.access_token',
            '*.refreshToken',
            '*.refresh_token',

            '*.client_secret',
            '*.clientSecret',
            '*.secret',

            '*.apiKey',
            '*.api_key',
            '*.token',
            '*.password',

            '*.jwt',
            '*.session',
            '*.sessionId',
            '*.session_id',
          ],
          censor: '[Redacted]',
        },
      },
    };
  }
}
