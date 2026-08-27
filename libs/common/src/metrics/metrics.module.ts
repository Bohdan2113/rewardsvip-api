import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '../config/config.module';
import { DbPoolMetricsCollector } from './db-pool.collector';

// Side-effect import: registers default Node runtime metrics on the shared registry.
import './metrics.registry';

/**
 * Wires the prom-client collectors. The /metrics endpoint itself is served by a
 * loopback http.Server in src/main.ts (not a controller), so it is never exposed
 * on the public application port and needs no auth.
 */
@Global()
@Module({
  imports: [ConfigModule],
  providers: [DbPoolMetricsCollector],
})
export class MetricsModule {}
