import { timingSafeEqual } from 'crypto';
import { Controller, ForbiddenException, Get, Headers } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { HealthCheck, HealthCheckResult } from '@nestjs/terminus';
import { HealthService } from './health.service';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';

export const HEALTH_CHECK_TOKEN_HEADER = 'x-rewardsvip-health-token';

@ApiTags('Health [AS COMMON]')
@Controller('/common/health')
@SkipAuth()
@SkipThrottle()
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @ApiOperation({ summary: 'Get app health status' })
  @ApiHeader({ name: HEALTH_CHECK_TOKEN_HEADER, required: true })
  @Get('/check')
  @HealthCheck()
  public async check(@Headers(HEALTH_CHECK_TOKEN_HEADER) healthCheckToken?: string): Promise<HealthCheckResult> {
    this.assertHealthCheckToken(healthCheckToken);

    return await this.healthService.check();
  }

  @ApiOperation({ summary: 'Get app readiness status' })
  @Get('/ready')
  @HealthCheck()
  public async ready(): Promise<HealthCheckResult> {
    return await this.healthService.ready();
  }

  @ApiOperation({ summary: 'Get app liveness status' })
  @Get('/live')
  public live(): HealthCheckResult {
    return this.healthService.live();
  }

  private assertHealthCheckToken(receivedToken?: string): void {
    const expectedToken = process.env.HEALTH_CHECK_TOKEN?.trim();

    if (!expectedToken || !receivedToken) {
      throw new ForbiddenException('Health check forbidden');
    }

    const expected = Buffer.from(expectedToken);
    const received = Buffer.from(receivedToken);

    if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
      throw new ForbiddenException('Health check forbidden');
    }
  }
}
