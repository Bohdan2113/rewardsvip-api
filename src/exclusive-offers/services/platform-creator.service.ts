import { Prisma } from '@app/common/prisma/.generated/client';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../libs/common/src';
import { FileType } from '../../files/files.enum';
import { FilesService } from '../../files/files.service';
import { CreatePlatformBody } from '../dto/request/body/create-platform.body';
import { UpdatePlatformBody } from '../dto/request/body/update-platform.body';
import {
  FindPlatformCreatorQuery,
  FindPlatformCreatorQuerySort,
} from '../dto/request/query/find-platform.creator.query';
import { PlatformFilterResponse } from '../dto/response/platform-filter.response';
import { PlatformResponse } from '../dto/response/platform.response';

@Injectable()
export class PlatformOffersCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fileService: FilesService,
  ) {}

  public async createPlatform(creatorId: string, payload: CreatePlatformBody) {
    const platform = await this.prisma.$.offerPlatform.findFirst({
      where: { name: { equals: payload.name, mode: 'insensitive' }, creatorId },
      select: PlatformResponse.prismaSelect(),
    });

    if (platform) {
      throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_PLATFORM_EXIST', message: 'Platform exist' });
    }

    const platformIco = await this.fileService.uploadFile(FileType.PLATFORM, payload.platformIco);

    return await this.prisma.$.offerPlatform.create({
      data: { ...payload, platformIco: platformIco, creatorId },
      select: PlatformResponse.prismaSelect(),
    });
  }

  public async updatePlatform(
    platformId: string,
    creatorId: string,
    payload: UpdatePlatformBody,
  ): Promise<PlatformResponse> {
    const platform = await this.prisma.$.offerPlatform.findUnique({
      where: { id: platformId, creatorId },
      select: PlatformResponse.prismaSelect(),
    });

    if (!platform) {
      throw new BadRequestException({ code: 'EXCLUSIVE_OFFERS_PLATFORM_NOT_FOUND' });
    }

    if (payload.name) {
      const checkExistingName = await this.prisma.$.offerPlatform.findFirst({
        select: { id: true },
        where: { creatorId, name: { equals: payload.name, mode: 'insensitive' } },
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

  public async getPlatforms(creatorId: string, query: FindPlatformCreatorQuery) {
    const search: Prisma.OfferPlatformWhereInput[] = [
      {
        name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' },
      },
    ];

    const where: Prisma.OfferPlatformFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      creatorId: creatorId,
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

  public async getPlatformFilter(creatorId: string) {
    return await this.prisma.$.offerPlatform.findMany({
      where: { creatorId },
      select: PlatformFilterResponse.prismaSelect(),
    });
  }

  public async deletePlatform(userId: string, platformId: string) {
    const platform = await this.prisma.$.offerPlatform.findUnique({
      where: { id: platformId, creatorId: userId },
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
}
