import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { ToggleCasinoConnectionCreatorBody } from '../../dto/requests/body/toggle/toggle-casino-connection.creator.body';
import { CasinoConnectionCreatorResponse } from '../../dto/responses/casino-connection.creator.response';
import { CasinosConnectionsCreatorService } from './connections.creator.service';
import { PrismaService } from '@app/common';

@Injectable()
export class CasinosConnectionsAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly casinosConnectionsCreatorService: CasinosConnectionsCreatorService,
  ) {}

  public async getProviderViaEnum(provider: string) {
    return await this.casinosConnectionsCreatorService.getProviderViaEnum(provider);
  }

  public async connect(
    creatorId: string,
    providerId: string,
    body: Pick<Prisma.CasinoConnectionUncheckedCreateInput, 'apiToken' | 'refferalCode'>,
  ): Promise<CasinoConnectionCreatorResponse> {
    const creator = await this.prisma.$.user.findUnique({ select: { id: true }, where: { id: creatorId } });

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }

    return await this.casinosConnectionsCreatorService.connect(creator.id, providerId, body);
  }

  public async toggleCasinoConnection(
    creatorId: string,
    providerId: string,
    body: ToggleCasinoConnectionCreatorBody,
  ): Promise<CasinoConnectionCreatorResponse> {
    const creator = await this.prisma.$.user.findUnique({ select: { id: true }, where: { id: creatorId } });

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }

    return await this.casinosConnectionsCreatorService.toggleCasinoConnection(creator.id, providerId, body);
  }
}
