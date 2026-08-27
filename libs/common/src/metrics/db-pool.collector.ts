import { Injectable } from '@nestjs/common';
import { Gauge } from 'prom-client';
import { ConfigService } from '../config/config.service';
import { metricsRegistry } from './metrics.registry';

/**
 * Exposes the live pg connection-pool stats as Prometheus gauges, read at scrape
 * time from the same pool the Prisma adapter uses (ConfigService.dbPool).
 *
 * rewardsvip_pg_pool_waiting > 0 is the pool-starvation signal that was invisible
 * during the 2026-06-18 login outage (the DB looked idle while logins queued for
 * a connection).
 */
@Injectable()
export class DbPoolMetricsCollector {
  constructor(config: ConfigService) {
    const pool = () => config.dbPool;

    new Gauge({
      name: 'rewardsvip_pg_pool_open',
      help: 'pg pool connections currently open (pg.Pool.totalCount)',
      registers: [metricsRegistry],
      collect() {
        this.set(pool()?.totalCount ?? 0);
      },
    });

    new Gauge({
      name: 'rewardsvip_pg_pool_idle',
      help: 'pg pool idle connections (pg.Pool.idleCount)',
      registers: [metricsRegistry],
      collect() {
        this.set(pool()?.idleCount ?? 0);
      },
    });

    new Gauge({
      name: 'rewardsvip_pg_pool_busy',
      help: 'pg pool in-use connections (open - idle)',
      registers: [metricsRegistry],
      collect() {
        const p = pool();
        this.set(p ? Math.max(0, p.totalCount - p.idleCount) : 0);
      },
    });

    new Gauge({
      name: 'rewardsvip_pg_pool_waiting',
      help: 'requests queued waiting for a pg pool connection (pg.Pool.waitingCount) — saturation signal',
      registers: [metricsRegistry],
      collect() {
        this.set(pool()?.waitingCount ?? 0);
      },
    });

    new Gauge({
      name: 'rewardsvip_pg_pool_size',
      help: 'configured pg pool size (DATABASE_POOL_SIZE)',
      registers: [metricsRegistry],
      collect() {
        this.set(config.databasePoolSize);
      },
    });
  }
}
