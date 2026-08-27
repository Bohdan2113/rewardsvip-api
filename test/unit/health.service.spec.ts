import { describe, expect, it, vi } from 'vitest';

import { HealthService } from '../../src/health/health.service';

describe('HealthService', () => {
  const createService = () => {
    const prisma = {};
    const healthCheckResult = {
      status: 'ok' as const,
      info: {},
      error: {},
      details: {},
    };
    const healthCheckService = {
      check: vi.fn(async (checks: Array<() => Promise<unknown>>) => {
        await Promise.all(checks.map((check) => check()));
        return healthCheckResult;
      }),
    };
    const diskHealthIndicator = {
      checkStorage: vi.fn().mockResolvedValue({ storage: { status: 'up' } }),
    };
    const prismaHealthIndicator = {
      pingCheck: vi.fn().mockResolvedValue({ prisma: { status: 'up' } }),
    };

    const service = new HealthService(
      prisma as never,
      healthCheckService as never,
      diskHealthIndicator as never,
      prismaHealthIndicator as never,
    );

    return {
      diskHealthIndicator,
      healthCheckResult,
      healthCheckService,
      prisma,
      prismaHealthIndicator,
      service,
    };
  };

  it('keeps the legacy check endpoint aligned with readiness', async () => {
    const { healthCheckResult, healthCheckService, service } = createService();

    await expect(service.check()).resolves.toBe(healthCheckResult);
    expect(healthCheckService.check).toHaveBeenCalledOnce();
  });

  it('checks database and local storage for readiness', async () => {
    const { diskHealthIndicator, prisma, prismaHealthIndicator, service } = createService();

    await service.ready();

    expect(prismaHealthIndicator.pingCheck).toHaveBeenCalledWith('prisma', prisma);
    expect(diskHealthIndicator.checkStorage).toHaveBeenCalledWith('storage', { path: '/', thresholdPercent: 0.5 });
  });

  it('returns lightweight process liveness without dependency checks', () => {
    const { healthCheckService, service } = createService();

    expect(service.live()).toMatchObject({
      status: 'ok',
      info: { process: { status: 'up' } },
      error: {},
      details: { process: { status: 'up' } },
    });
    expect(healthCheckService.check).not.toHaveBeenCalled();
  });
});
