import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateProviderBody } from 'src/challenges/dto/request/body/create-provider.body';
import { PrismaService } from '../../../../libs/common/src';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { ProviderResponse } from '../../dto/response/provider.response';

@Injectable()
export class ChallengeProviderAdminService {
  constructor(private readonly prisma: PrismaService) {}

  public async createProvider(payload: CreateProviderBody) {
    const provider = await this.prisma.$.challengeProvider.findFirst({
      where: { name: payload.name },
      select: ProviderResponse.prismaSelect(),
    });

    if (provider) {
      throw new BadRequestException({ code: 'CHALLENGE_PROVIDER_EXIST' });
    }

    return await this.prisma.$.challengeProvider.create({ data: payload, select: ProviderResponse.prismaSelect() });
  }

  public async getProviders(query: PaginatedQuery) {
    return await this.prisma.$.challengeProvider.findManyWithCount(
      { skip: query.skip, take: query.take },
      { orderBy: { name: Prisma.SortOrder.desc }, select: ProviderResponse.prismaSelect() },
    );
  }

  public async getProvider(providerId: string) {
    const provider = await this.prisma.$.challengeProvider.findUnique({
      where: { id: providerId },
      select: ProviderResponse.prismaSelect(),
    });

    if (!provider) {
      throw new BadRequestException({ code: 'CHALLENGE_PROVIDER_NOT_FOUND' });
    }

    return provider;
  }

  public async deleteProvider(providerId: string) {
    const provider = await this.prisma.$.challengeProvider.findUnique({
      where: { id: providerId },
      select: { id: true },
    });

    if (!provider) {
      throw new BadRequestException({ code: 'CHALLENGE_PROVIDER_NOT_FOUND' });
    }

    return await this.prisma.$.challengeProvider.delete({
      where: { id: providerId },
      select: ProviderResponse.prismaSelect(),
    });
  }
}
