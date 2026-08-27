import { collectDefaultMetrics, Registry } from 'prom-client';

/**
 * Single shared prom-client registry for the API. Collectors register against
 * this registry, and it is exposed over a loopback-only /metrics server
 * (see src/main.ts) that the GMP collector sidecar scrapes — never reachable on
 * the public application port.
 */
export const metricsRegistry = new Registry();

metricsRegistry.setDefaultLabels({
  service: 'rewards-vip-api',
  env: process.env.NODE_ENV ?? 'unknown',
  // K_REVISION is injected into every Cloud Run container — lets us slice by deploy.
  revision: process.env.K_REVISION ?? 'local',
});

// Node runtime metrics: heap (vs the 3 GB OOM cap), event-loop lag, GC, handles.
// Canonical names (no prefix) so community Node dashboards work as-is.
collectDefaultMetrics({ register: metricsRegistry });
