import { ConfigService, PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { BadRequestException, Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import Cloudflare, { APIError } from 'cloudflare';

@Injectable()
export class CloudflareService {
  constructor(
    @Inject('CLOUDFLARE_CLIENT')
    private readonly client: Cloudflare,
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  public async createHostname(userId: string, customDomain: string, tx: PrismaTransaction): Promise<void> {
    const response = await this.client.customHostnames
      .create({
        hostname: new URL(customDomain).hostname,
        zone_id: this.config.get('CLOUDFLARE_ZONE_ID'),
        ssl: { type: 'dv', method: 'http', settings: { min_tls_version: '1.0' } },
      })
      .catch((error: APIError) => {
        throw new InternalServerErrorException({ message: error.errors.map((err) => err.message!) });
      });

    await tx.user.updateMany({
      where: { id: userId },
      data: { customDomain, customDomainCFID: response.id },
    });
  }

  public async deleteHostname(userId: string, tx: PrismaTransaction): Promise<void> {
    const user = await this.prisma.user.findFirstOrThrow({
      select: { customDomainCFID: true },
      where: { id: userId, customDomain: { not: null }, customDomainCFID: { not: null } },
    });

    const response = await this.client.customHostnames
      .delete(user.customDomainCFID!, { zone_id: this.config.get('CLOUDFLARE_ZONE_ID') })
      .catch((error: APIError) => {
        throw new BadRequestException({ message: error.errors.map((err) => err.message!) });
      });

    await tx.user.updateMany({
      where: { id: userId, customDomainCFID: response.id ?? Prisma.skip },
      data: { customDomain: null, customDomainCFID: null },
    });
  }
}
