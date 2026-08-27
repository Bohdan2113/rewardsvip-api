import { ForbiddenException } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { HEALTH_CHECK_TOKEN_HEADER, HealthController } from '../../src/health/health.controller';

describe('HealthController', () => {
  const originalHealthCheckToken = process.env.HEALTH_CHECK_TOKEN;

  afterEach(() => {
    if (typeof originalHealthCheckToken === 'undefined') {
      delete process.env.HEALTH_CHECK_TOKEN;
    } else {
      process.env.HEALTH_CHECK_TOKEN = originalHealthCheckToken;
    }
  });

  const createController = () => {
    const healthCheckResult = {
      status: 'ok' as const,
      info: {},
      error: {},
      details: {},
    };
    const healthService = {
      check: vi.fn().mockResolvedValue(healthCheckResult),
      ready: vi.fn().mockResolvedValue(healthCheckResult),
      live: vi.fn().mockReturnValue(healthCheckResult),
    };

    return {
      controller: new HealthController(healthService as never),
      healthCheckResult,
      healthService,
    };
  };

  it('documents the probe token header name', () => {
    expect(HEALTH_CHECK_TOKEN_HEADER).toBe('x-rewardsvip-health-token');
  });

  it('rejects unauthenticated health checks', async () => {
    process.env.HEALTH_CHECK_TOKEN = 'expected-probe-token';
    const { controller, healthService } = createController();

    await expect(controller.check()).rejects.toBeInstanceOf(ForbiddenException);
    expect(healthService.check).not.toHaveBeenCalled();
  });

  it('rejects health checks with the wrong token', async () => {
    process.env.HEALTH_CHECK_TOKEN = 'expected-probe-token';
    const { controller, healthService } = createController();

    await expect(controller.check('wrong-probe-token')).rejects.toBeInstanceOf(ForbiddenException);
    expect(healthService.check).not.toHaveBeenCalled();
  });

  it('allows health checks with the configured token', async () => {
    process.env.HEALTH_CHECK_TOKEN = 'expected-probe-token';
    const { controller, healthCheckResult, healthService } = createController();

    await expect(controller.check('expected-probe-token')).resolves.toBe(healthCheckResult);
    expect(healthService.check).toHaveBeenCalledOnce();
  });
});
