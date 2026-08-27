import { CasinoProviderProposeStatus, CasinoProviderStatus, Prisma } from '@app/common/prisma/.generated/client';
import { ChallengeType, CheckType, WalletType } from '@app/common/prisma/.generated/enums';
import { PrismaService } from '@app/common/prisma/prisma.service';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CasinoProviderPublicResponse } from 'src/casinos/dto/responses/casino-provider.public.response';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { isUploadedFile } from 'src/files/is-uploaded-file.util';
import { CreateDefaultProviderAdminBody } from '../../dto/requests/body/custom/create-default.admin.body';
import { UpdateDefaultProviderAdminBody } from '../../dto/requests/body/custom/update-default.admin.body';
import { FindCasinoProvidersAdminQuery } from '../../dto/requests/query/find-casino-providers.admin.query';
import { CasinoProviderAdminResponse } from '../../dto/responses/casino-provider.admin.response';
import {
  FindCasinoProviderProposesAdminQuery,
  FindCasinoProviderProposesAdminQuerySort,
} from 'src/casinos/dto/requests/query/find-casino-provider-proposes.admin.query';
import { CasinoProviderProposeResponse } from 'src/casinos/dto/responses/casino-provider-propose.response';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { UpdateProposeCasinoCreatorBody } from 'src/casinos/dto/requests/body/propose/update-propose-casino.creator.body';

@Injectable()
export class CasinoProvidersAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fileService: FilesService,
  ) {}

  public async getCasinoProviders(
    query: FindCasinoProvidersAdminQuery,
  ): Promise<PaginatedResponseShape<CasinoProviderAdminResponse>> {
    const search: Prisma.CasinoProviderWhereInput[] = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { shortCode: { contains: query.search, mode: 'insensitive' } },
    ];

    const where: Prisma.CasinoProviderWhereInput = {
      isIntegrated: typeof query.isIntegrated === 'boolean' ? query.isIntegrated : Prisma.skip,
      isDisabled: typeof query.isDisabled === 'boolean' ? query.isDisabled : Prisma.skip,
      type: { in: query.types ?? Prisma.skip },
      OR: query.search ? search : Prisma.skip,
    };

    const { total, data } = await this.prisma.$.casinoProvider.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        select: CasinoProviderAdminResponse.prismaSelect(),
      },
    );

    return {
      data: data.map(({ _count, ...item }) => ({
        ...item,
        creatorsCount: _count.casinoConnections,
        usersCount: _count.subscriptionReferrals,
      })),
      total,
    };
  }

  public async changeProviderStatus(casinoProviderId: string, status: CasinoProviderStatus): Promise<void> {
    const provider = await this.prisma.$.casinoProvider.findUnique({
      where: { id: casinoProviderId },
    });

    if (!provider) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_NOT_FOUND' });
    }

    await this.prisma.$.casinoProvider.update({
      where: { id: provider.id },
      select: { id: true },
      data: { status },
    });
  }

  public async createSystemDefaultCasino(
    body: CreateDefaultProviderAdminBody,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<CasinoProviderPublicResponse> {
    const provider = body.provider.toUpperCase();

    const providerWithSameName = await tx.casinoProvider.findFirst({
      select: { id: true },
      where: {
        name: { contains: body.name, mode: 'insensitive' },
      },
    });

    if (providerWithSameName) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_EXIST' });
    }

    const existingDefault = await tx.casinoProvider.findFirst({
      select: { id: true },
      where: { default: { equals: provider } },
    });

    if (existingDefault) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_EXIST' });
    }

    const providerImage = await this.fileService.uploadFile(FileType.CASINO, body.providerImage);

    const casino = await tx.casinoProvider.create({
      select: CasinoProviderPublicResponse.prismaSelect(),
      data: {
        name: body.name,
        default: provider,
        shortCode: body.shortCode ?? Prisma.skip,
        platformUrl: body.platformUrl ?? Prisma.skip,
        type: body.type ?? Prisma.skip,
        providerImage,
        experienceCoefficient: body.experienceCoefficient ?? 1,
        wagerCoefficient: body.wagerCoefficient ?? 1,
      },
    });

    const challengeProvider = await tx.challengeProvider.create({
      select: { id: true, name: true },
      data: {
        name: body.name,
        casinoProviderId: casino.id,
        actionSupportedTypes: [ChallengeType.WAGER],
        supportedTypesOfChecks: [CheckType.AUTO, CheckType.MANUAL],
      },
    });

    await tx.challengeTemplate.createMany({
      data: Object.values(CheckType).map((checkType) => ({
        checkType,
        providerId: challengeProvider.id,
        type: ChallengeType.WAGER,
        serviceType: WalletType.STREAMER,
        title: casino.name,
        description: `Wager ${casino.name}`,
      })),
    });

    return casino;
  }

  public async updateSystemDefaultCasino(
    providerId: string,
    body: UpdateDefaultProviderAdminBody,
  ): Promise<CasinoProviderPublicResponse> {
    const casinoProvider = await this.prisma.$.casinoProvider.findFirst({
      select: { id: true },
      where: { id: providerId },
    });

    if (!casinoProvider) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_NOT_FOUND' });
    }

    if (typeof body.name === 'string') {
      const providerWithSameName = await this.prisma.$.casinoProvider.findFirst({
        select: { id: true },
        where: {
          id: { not: casinoProvider.id },
          name: { contains: body.name, mode: 'insensitive' },
        },
      });

      if (providerWithSameName) {
        throw new BadRequestException({ code: 'CASINO_PROVIDER_EXIST' });
      }
    }

    const providerImage = isUploadedFile(body.providerImage)
      ? await this.fileService.uploadFile(FileType.CASINO, body.providerImage)
      : Prisma.skip;

    return await this.prisma.$.$transaction(async (tx) => {
      const updatedProvider = await tx.casinoProvider.update({
        select: CasinoProviderPublicResponse.prismaSelect(),
        where: { id: casinoProvider.id },
        data: {
          name: body.name ?? Prisma.skip,
          shortCode: body.shortCode ?? Prisma.skip,
          platformUrl: body.platformUrl ?? Prisma.skip,
          type: body.type ?? Prisma.skip,
          providerImage: providerImage ?? Prisma.skip,
          wagerCoefficient: body.wagerCoefficient ?? Prisma.skip,
          experienceCoefficient: body.experienceCoefficient ?? Prisma.skip,
          isDisabled: body.isDisabled ?? Prisma.skip,
        },
      });

      if (typeof body.name === 'string') {
        await tx.challengeTemplate.updateMany({
          where: { provider: { casinoProviderId: updatedProvider.id } },
          data: {
            title: `${updatedProvider.name}`,
            description: `Wager ${updatedProvider.name}`,
          },
        });
      }

      return updatedProvider;
    });
  }

  public async deleteSystemDefaultCasino(providerId: string): Promise<void> {
    const casinoProvider = await this.prisma.$.casinoProvider.findFirst({
      select: {
        id: true,
        isIntegrated: true,
        _count: {
          select: {
            leaderboards: true,
            casinoConnections: true,
            casinoReferrals: true,
          },
        },
      },
      where: { id: providerId },
    });

    if (!casinoProvider) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_NOT_FOUND' });
    }

    if (casinoProvider.isIntegrated) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_IS_SYSTEM_DEFAULT' });
    }

    const storeChallengesCount = await this.prisma.$.storeChallenge.count({
      where: {
        challengeTemplate: {
          provider: { casinoProviderId: casinoProvider.id },
        },
      },
    });

    if (
      casinoProvider._count.leaderboards > 0 ||
      casinoProvider._count.casinoConnections > 0 ||
      casinoProvider._count.casinoReferrals > 0 ||
      storeChallengesCount > 0
    ) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_IN_USE' });
    }

    await this.prisma.$.$transaction(async (tx) => {
      await tx.casinoProvider.delete({
        select: { id: true },
        where: { id: casinoProvider.id },
      });
    });
  }

  public async getCasinoProviderProposes(
    query: FindCasinoProviderProposesAdminQuery,
  ): Promise<PaginatedResponseShape<CasinoProviderProposeResponse>> {
    const search: Prisma.CasinoProviderProposeWhereInput[] = [
      { name: { contains: query.search, mode: 'insensitive' } },
      {
        creator: {
          OR: [
            { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
            { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
          ],
        },
      },
    ];

    const where: Prisma.CasinoProviderProposeWhereInput = {
      creatorId: { in: query.creatorIds ?? Prisma.skip },
      type: { in: query.types ?? Prisma.skip },
      status: { in: query.statuses ?? Prisma.skip },
      OR: query.search ? search : Prisma.skip,
    };

    const order: Record<
      FindCasinoProviderProposesAdminQuerySort,
      Prisma.CasinoProviderProposeOrderByWithRelationInput
    > = {
      [FindCasinoProviderProposesAdminQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindCasinoProviderProposesAdminQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
      [FindCasinoProviderProposesAdminQuerySort.NAME]: { name: query.sortOrder },
      [FindCasinoProviderProposesAdminQuerySort.STATUS]: { status: query.sortOrder },
    };

    return await this.prisma.$.casinoProviderPropose.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where,
        orderBy: order[query.sort],
        select: CasinoProviderProposeResponse.prismaSelect(),
      },
    );
  }

  public async getOneCasinoProviderPropose(proposeId: string): Promise<CasinoProviderProposeResponse> {
    const propose = await this.prisma.$.casinoProviderPropose.findUnique({
      where: { id: proposeId },
      select: CasinoProviderProposeResponse.prismaSelect(),
    });

    if (!propose) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_PROPOSE_NOT_FOUND' });
    }

    return propose;
  }

  public async updateCasinoProviderPropose(
    proposeId: string,
    body: UpdateProposeCasinoCreatorBody,
  ): Promise<CasinoProviderProposeResponse> {
    const propose = await this.prisma.$.casinoProviderPropose.findUnique({
      select: { id: true },
      where: { id: proposeId },
    });

    if (!propose) {
      throw new BadRequestException({ code: 'CASINO_PROVIDER_PROPOSE_NOT_FOUND' });
    }

    return await this.prisma.$.casinoProviderPropose.update({
      select: CasinoProviderProposeResponse.prismaSelect(),
      where: { id: propose.id },
      data: { status: CasinoProviderProposeStatus.REJECTED },
    });
  }
}
