import { Prisma } from '@app/common/prisma/.generated/client';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { FileType } from '../../files/files.enum';
import { FilesService } from '../../files/files.service';
import { CreatePlatformAdminBody } from '../dto/request/body/create-platform-admin.body';
import { UpdatePlatformAdminBody } from '../dto/request/body/update-platform-admin.body';
import { FindPlatformAdminQuery } from '../dto/request/query/find-platform.admin.query';
import { FindPlatformCreatorQuerySort } from '../dto/request/query/find-platform.creator.query';
import { PlatformFiltersAdminQuery } from '../dto/request/query/offer-platform-admin.query';
import { PlatformFilterResponse } from '../dto/response/platform-filter.response';
import { PlatformResponse } from '../dto/response/platform.response';

@Injectable()
export class PlatformOffersAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fileService: FilesService,
  ) {}

  public async createPlatform(payload: CreatePlatformAdminBody) {
    const platform = await this.prisma.$.offerPlatform.findFirst({
      where: { name: { equals: payload.name, mode: 'insensitive' }, creatorId: payload.creatorId },
      select: PlatformResponse.prismaSelect(),
    });

    if (platform) {
      throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_PLATFORM_EXIST', message: 'Platform exist' });
    }

    const platformIco = await this.fileService.uploadFile(FileType.PLATFORM, payload.platformIco);

    return await this.prisma.$.offerPlatform.create({
      data: { ...payload, platformIco: platformIco, creatorId: payload.creatorId },
      select: PlatformResponse.prismaSelect(),
    });
  }

  public async updatePlatform(platformId: string, payload: UpdatePlatformAdminBody): Promise<PlatformResponse> {
    const platform = await this.prisma.$.offerPlatform.findUnique({
      where: { id: platformId, creatorId: payload.creatorId },
      select: PlatformResponse.prismaSelect(),
    });

    if (!platform) {
      throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_PLATFORM_NOT_FOUND' });
    }

    if (payload.name) {
      const checkExistingName = await this.prisma.$.offerPlatform.findFirst({
        select: { id: true },
        where: { creatorId: payload.creatorId, name: { equals: payload.name, mode: 'insensitive' } },
      });

      if (checkExistingName) {
        throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_PLATFORM_EXIST' });
      }
    }

    let platformNewIco = null;

    if (payload.platformIco) {
      const key = this.fileService.extractFileKey(platform.platformIco!);
      const [_, newImage] = await Promise.all([
        this.fileService.deleteFile(key),
        this.fileService.uploadFile(FileType.PLATFORM, payload.platformIco),
      ]);
      platformNewIco = newImage;
    }

    return await this.prisma.$.offerPlatform.update({
      where: { id: platform.id },
      data: { ...payload, platformIco: platformNewIco ?? Prisma.skip },
      select: PlatformResponse.prismaSelect(),
    });
  }

  public async deletePlatform(platformId: string) {
    const platform = await this.prisma.$.offerPlatform.findUnique({
      where: { id: platformId },
      select: PlatformResponse.prismaSelect(),
    });

    if (!platform) {
      throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_PLATFORM_NOT_FOUND' });
    }

    return await this.prisma.$.offerPlatform.delete({
      where: { id: platformId },
      select: PlatformResponse.prismaSelect(),
    });
  }

  public async getPlatforms(query: FindPlatformAdminQuery) {
    const search: Prisma.OfferPlatformWhereInput[] = [
      {
        name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' },
      },
    ];

    const where: Prisma.OfferPlatformFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      creatorId: query.creatorId ?? Prisma.skip,
    };

    const order: Record<FindPlatformCreatorQuerySort, Prisma.OfferPlatformOrderByWithRelationInput> = {
      [FindPlatformCreatorQuerySort.NAME]: { name: query.sortOrder },
      [FindPlatformCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
    };

    return this.prisma.$.offerPlatform.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: PlatformResponse.prismaSelect(),
      },
    );
  }

  public async getPlatformFilter(query: PlatformFiltersAdminQuery) {
    return this.prisma.$.offerPlatform.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: { creatorId: query.creatorId ?? Prisma.skip },
        select: PlatformFilterResponse.prismaSelect(),
      },
    );
  }
}
