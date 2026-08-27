import {
  CommonHttpModule,
  ConfigModule,
  ConfigService,
  CryptrModule,
  HttpMetricsInterceptor,
  MetricsModule,
  PrismaModule,
  RedisModule,
} from '@app/common';
import { CacheNamespace, RedisCacheModule } from '@app/common/cache';
import { ThrottlerBehindProxyGuard } from '@app/common/shared/guards/throttler-behind-proxy.guard';
import { ExpressAdapter } from '@bull-board/express';
import { BullBoardModule } from '@bull-board/nestjs';
import KeyvRedis, { Keyv } from '@keyv/redis';
import { ThrottlerStorageRedisService } from '@nest-lab/throttler-storage-redis';
import { BullModule } from '@nestjs/bullmq';
import { CacheManagerOptions, CacheModule } from '@nestjs/cache-manager';
import {
  ClassSerializerInterceptor,
  ForbiddenException,
  Global,
  Module,
  UnauthorizedException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { MulterModule } from '@nestjs/platform-express';
import { ScheduleModule } from '@nestjs/schedule';
import { minutes, ThrottlerModule, ThrottlerModuleOptions } from '@nestjs/throttler';
import { SentryGlobalFilter, SentryModule } from '@sentry/nestjs/setup';
import { QueueOptions } from 'bullmq';
import { NextFunction, Request, Response } from 'express';
import Redis from 'ioredis';
import multer from 'multer';
import { MurLockModule, MurLockModuleOptions } from 'murlock';
import { LoggerModule } from 'nestjs-pino';
import { CloudflareModule } from 'src/cloudflare/cloudflare.module';
import { LiveStreamsModule } from 'src/live-streams/live-streams.module';
import { AchievementsModule } from './achievements/achievements.module';
import { AuthModule } from './auth/auth.module';
import { AuthGuard } from './auth/guards/auth.guard';
import { CasinosModule } from './casinos/casinos.module';
import { ChallengesModule } from './challenges/challenges.module';
import { ComingSoonModule } from './coming-soon/coming-soon.module';
import { CreatorsModule } from './creators/creators.module';
import { DashboardsModule } from './dashboards/dashboards.module';
import { EventsModule } from './events/events.module';
import { ExclusiveOffersModule } from './exclusive-offers/exclusive-offers.module';
import { FaqsModule } from './faqs/faqs.module';
import { FilesModule } from './files/files.module';
import { HealthModule } from './health/health.module';
import { InventoriesModule } from './inventories/inventories.module';
import { LeaderboardsModule } from './leaderboards/leaderboards.module';
import { LootboxesModule } from './lootboxes/lootboxes.module';
import { MiscModule } from './misc/misc.module';
import { NotificationsModule } from './notifications/notifications.module';
import { OrdersModule } from './orders/orders.module';
import { RaffleModule } from './raffle/raffle.module';
import { SendgridModule } from './sendgrid/sendgrid.module';
import { SettingsModule } from './settings/settings.module';
import { StaffsModule } from './staffs/staffs.module';
import { StoresModule } from './stores/stores.module';
import { StreamsModule } from './streams/streams.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { SupportTicketsModule } from './support-tickets/support-tickets.module';
import { UsersModule } from './users/users.module';
import { WaitlistModule } from './waitlist/waitlist.module';
import { WalletsModule } from './wallets/wallets.module';
import { WebSocketsModule } from './websockets/websockets.module';

@Global()
@Module({
  imports: [
    SentryModule.forRoot(),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => config.getLoggerModuleConfig(),
    }),
    ScheduleModule.forRoot(),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService): QueueOptions => {
        return { connection: { url: config.get('REDIS_URL') } };
      },
    }),
    BullBoardModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        return {
          route: '/jobs',
          adapter: ExpressAdapter,
          boardOptions: {
            uiConfig: {
              boardTitle: 'Rewards VIP',
              boardLogo: { path: '/static/logo.svg' },
              favIcon: { default: '/static/logo.svg', alternative: '/static/logo.svg' },
            },
          },
          middleware: (req: Request, _res: Response, next: NextFunction) => {
            // COMMON CONDITIONS
            if (!req.isAuthenticated()) {
              throw new UnauthorizedException({ code: 'AUTH_UNAUTHORIZED_EXCEPTION' });
            }
            // DEVELOPER ACCESS
            if (!req.user.isDeveloper) {
              throw new ForbiddenException({ code: 'DEVELOPER_ACCESS_NOT_PERMITTED' });
            }
            // TWO FACTOR
            if (!req.session.twoFactorVerified) {
              throw new ForbiddenException({ code: 'AUTH_TWO_FACTOR_REQUIRED' });
            }

            return next();
          },
        };
      },
    }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      global: true,
      useFactory: async (config: ConfigService): Promise<JwtModuleOptions> => {
        return {
          secret: config.get('JWT_SECRET'),
          signOptions: { expiresIn: 24 * 60 * 60 },
        };
      },
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService): ThrottlerModuleOptions => {
        return {
          throttlers: [{ limit: 1200, ttl: minutes(1) }],
          storage: new ThrottlerStorageRedisService(new Redis(config.get('REDIS_URL'))),
          skipIf: (context) => {
            return context.getType() !== 'http' || context.switchToHttp().getRequest<Request>().isUnauthenticated();
          },
        };
      },
    }),
    MulterModule.register({
      storage: multer.memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024, files: 100 },
      fileFilter: async (_req, file, callback) => {
        if (/^image\/(?!svg\+xml$).+$/.test(file.mimetype) || /^text\/csv$/.test(file.mimetype)) {
          return callback(null, true);
        } else {
          return callback(new UnsupportedMediaTypeException({ code: 'SYSTEM_UPLOADER_INVALID_FILE_TYPE' }), false);
        }
      },
    }),
    RedisModule,
    CryptrModule,
    RedisCacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        store: {
          [CacheNamespace.integrations]: new Keyv({
            store: new KeyvRedis(config.get('REDIS_URL')),
            namespace: CacheNamespace.integrations,
            useKeyPrefix: false,
          }),
          [CacheNamespace.global]: new Keyv({
            store: new KeyvRedis(config.get('REDIS_URL')),
            namespace: CacheNamespace.global,
            useKeyPrefix: false,
          }),
        },
      }),
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: async (config: ConfigService): Promise<CacheManagerOptions> => {
        return { ttl: 60_000, stores: [new KeyvRedis(config.get('REDIS_URL'))] };
      },
    }),
    MurLockModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (config: ConfigService): Promise<MurLockModuleOptions> => {
        return {
          wait: 1000,
          maxAttempts: 5,
          blocking: false,
          logLevel: 'log',
          lockKeyPrefix: 'custom',
          ignoreUnlockFail: false,
          failFastOnRedisError: false,
          redisOptions: { url: config.get('REDIS_URL') },
        };
      },
    }),

    PrismaModule.forRoot(),
    CommonHttpModule,
    ConfigModule,
    HealthModule,
    MetricsModule,
    SendgridModule,
    AuthModule,
    MiscModule,
    UsersModule,
    ComingSoonModule,
    CreatorsModule,
    FilesModule,
    WebSocketsModule,
    WalletsModule,
    StreamsModule,
    StoresModule,
    EventsModule,
    ExclusiveOffersModule,
    RaffleModule,
    ChallengesModule,
    FaqsModule,
    LootboxesModule,
    SupportTicketsModule,
    WaitlistModule,
    NotificationsModule,
    SettingsModule,
    StaffsModule,
    CasinosModule,
    LeaderboardsModule,
    AchievementsModule,
    SubscriptionsModule,
    DashboardsModule,
    InventoriesModule,
    OrdersModule,
    CloudflareModule,
    LiveStreamsModule,
  ],
  controllers: [],
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: ThrottlerBehindProxyGuard },
    { provide: APP_FILTER, useClass: SentryGlobalFilter },
    { provide: APP_INTERCEPTOR, useClass: HttpMetricsInterceptor },
    { provide: APP_INTERCEPTOR, useClass: ClassSerializerInterceptor },
  ],
  exports: [MulterModule],
})
export class AppModule {}
