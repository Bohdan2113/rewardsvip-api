import { Injectable, Logger, OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { MetricServiceClient } from '@google-cloud/monitoring';
import { randomUUID } from 'node:crypto';
import { ConfigService } from '../config/config.service';

const PREFIX = 'custom.googleapis.com/prisma/';
const INTERVAL_MS = 60_000;

/**
 * Emits pg connection-pool gauges to Google Cloud Monitoring once a minute so
 * pool saturation becomes observable + alertable. This is the failure mode
 * behind the 2026-06-18 login outage: slow queries held every pool connection,
 * so logins queued for a slot and timed out — invisible to all infra metrics
 * (DB CPU stayed low). `pool_waiting > 0` is the direct starvation signal.
 *
 * Mirrors LiveMetricsService: lazy ADC MetricServiceClient, `global` resource,
 * implicit GAUGE/INT64, best-effort (never throws). Gated on
 * DB_POOL_METRICS_ENABLED. Reads the pool held by ConfigService (the same
 * instance Prisma's pg adapter uses).
 */
@Injectable()
export class PrismaPoolMetricsService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly log = new Logger(PrismaPoolMetricsService.name);
  private client?: MetricServiceClient;
  private projectId?: string;
  private timer?: NodeJS.Timeout;

  // Distinguishes this process's series so multiple Cloud Run instances don't
  // collide on the same (metric, resource) time series (dashboards REDUCE_SUM
  // across instances for the fleet total).
  private readonly instance = `${process.env.K_REVISION ?? 'local'}-${randomUUID().slice(0, 8)}`;

  constructor(private readonly config: ConfigService) {}

  onApplicationBootstrap(): void {
    if (!this.config.dbPoolMetricsEnabled) return;
    this.timer = setInterval(() => void this.flush(), INTERVAL_MS);
    this.timer.unref?.();
    this.log.log('Prisma pool metrics emitter started (every 60s).');
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  /** Resolve the GCP project once: explicit config wins, else ADC/metadata. */
  private async resolveProject(): Promise<string | undefined> {
    if (this.projectId) return this.projectId;
    if (this.config.gcpProjectId) {
      this.projectId = this.config.gcpProjectId;
      return this.projectId;
    }
    try {
      this.projectId = await this.client!.getProjectId();
    } catch (e) {
      this.log.warn(`pool metrics: could not resolve GCP project: ${(e as Error).message}`);
    }
    return this.projectId;
  }

  private async flush(): Promise<void> {
    const pool = this.config.dbPool;
    if (!pool) return;
    this.client ??= new MetricServiceClient();
    const project = await this.resolveProject();
    if (!project) return;

    const open = pool.totalCount ?? 0;
    const idle = pool.idleCount ?? 0;
    const waiting = pool.waitingCount ?? 0;
    const busy = Math.max(0, open - idle);
    const size = this.config.databasePoolSize;
    const seconds = Math.floor(Date.now() / 1000);

    const labels = { instance: this.instance };
    const gauge = (leaf: string, value: number) => ({
      metric: { type: PREFIX + leaf, labels },
      resource: { type: 'global', labels: { project_id: project } },
      points: [{ interval: { endTime: { seconds } }, value: { int64Value: value } }],
    });

    try {
      await this.client.createTimeSeries({
        name: `projects/${project}`,
        timeSeries: [
          gauge('pool_open', open),
          gauge('pool_busy', busy),
          gauge('pool_idle', idle),
          gauge('pool_waiting', waiting),
          gauge('pool_size', size),
        ] as any,
      });
    } catch (e) {
      this.log.warn(`pool metrics write failed: ${(e as Error).message}`);
    }
  }
}
