import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { DynamicModule, Global, Module } from '@nestjs/common';
import { days } from '@nestjs/throttler';
import { SentryModule } from '@sentry/nestjs/setup';
import { LoggerModule } from 'nestjs-pino';
import { ConfigModule } from '../config/config.module';
import { ConfigService } from '../config/config.service';
import { IS_WORKER } from '../app-role';
import { PRISMA_QUEUE } from './prisma.const';
import { PrismaPoolMetricsService } from './prisma-pool-metrics.service';
import { StatisticsProcessor } from './prisma.processor';
import { PrismaService } from './prisma.service';

@Global()
@Module({})
export class PrismaModule {
  static forRoot(): DynamicModule {
    return {
      module: PrismaModule,
      global: true,
      imports: [
        ConfigModule,
        SentryModule.forRoot(),
        LoggerModule.forRootAsync({
          inject: [ConfigService],
          useFactory: (config: ConfigService) => config.getLoggerModuleConfig(),
        }),

        BullModule.registerQueue({
          name: PRISMA_QUEUE,
          defaultJobOptions: {
            attempts: 5,
            removeOnFail: { count: 1000, age: days(1) },
            removeOnComplete: { count: 1000, age: days(1) },
          },
        }),
        BullBoardModule.forFeature({
          name: PRISMA_QUEUE,
          adapter: BullMQAdapter,
        }),
      ],
      // StatisticsProcessor (materialized-view refresh worker + scheduler) runs
      // only on the worker role. PrismaService/pool-metrics stay on both.
      providers: [PrismaService, ...(IS_WORKER ? [StatisticsProcessor] : []), PrismaPoolMetricsService],
      exports: [PrismaService],
    };
  }

  static forSeed(): DynamicModule {
    return {
      module: PrismaModule,
      global: true,
      imports: [
        ConfigModule,
        SentryModule.forRoot(),
        LoggerModule.forRootAsync({
          inject: [ConfigService],
          useFactory: (config: ConfigService) => config.getLoggerModuleConfig(),
        }),
      ],
      providers: [PrismaService],
      exports: [PrismaService],
    };
  }
}
