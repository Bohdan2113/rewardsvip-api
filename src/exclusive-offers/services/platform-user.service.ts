import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { PlatformFilterResponse } from '../dto/response/platform-filter.response';

@Injectable()
export class PlatformOffersUserService {
  constructor(private readonly prisma: PrismaService) {}

  public async getPlatformFilter(slug: string) {
    return await this.prisma.$.offerPlatform.findMany({
      where: { creator: { settings: { siteSlug: slug } } },
      select: PlatformFilterResponse.prismaSelect(),
    });
  }
}
