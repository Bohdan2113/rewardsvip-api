import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { PlatformFilterResponse } from '../dto/response/platform-filter.response';

@Injectable()
export class PlatformOffersPublicService {
  constructor(private readonly prisma: PrismaService) {}

  public async getPlatformFilter(slug: string) {
    return await this.prisma.$.offerPlatform.findMany({
      where: {
        creator: {
          roles: { has: UserRole.CREATOR },
          isApproved: true,
          isDeleted: false,
          settings: { siteSlug: slug, maintanceMode: false },
        },
      },
      select: PlatformFilterResponse.prismaSelect(),
    });
  }
}
