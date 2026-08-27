import { Injectable } from '@nestjs/common';
import { DiskHealthIndicator, HealthCheckResult, HealthCheckService, PrismaHealthIndicator } from '@nestjs/terminus';
import { PrismaService } from '../../libs/common/src';

@Injectable()
export class HealthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly healthCheckService: HealthCheckService,
    private readonly diskHealthIndicator: DiskHealthIndicator,
    private readonly prismaHealthIndicator: PrismaHealthIndicator,
  ) {}

  public async check(): Promise<HealthCheckResult> {
    return await this.ready();
  }

  public async ready(): Promise<HealthCheckResult> {
    return await this.healthCheckService.check([
      () => this.prismaHealthIndicator.pingCheck('prisma', this.prisma),
      () => this.diskHealthIndicator.checkStorage('storage', { path: '/', thresholdPercent: 0.5 }),
    ]);
  }

  public live(): HealthCheckResult {
    const processHealth = {
      status: 'up' as const,
      uptimeSeconds: Math.round(process.uptime()),
    };

    return {
      status: 'ok',
      info: { process: processHealth },
      error: {},
      details: { process: processHealth },
    };
  }
}
