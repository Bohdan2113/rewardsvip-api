import { PrismaService } from '@app/common';
import { WalletType } from '@app/common/prisma/.generated/enums';
import { BadRequestException, Injectable } from '@nestjs/common';
import { UpdateStoreCreatorBody } from '../../dto/store-manage/requests/body/update-store.creator.body';
import { StoreCreatorResponse } from '../../dto/store-manage/responses/find-store.creator.response';

@Injectable()
export class StoreCreatorService {
  constructor(private readonly prisma: PrismaService) {}

  public async findCreatorStore(ownerId: string) {
    const store = await this.prisma.$.store.findFirst({
      where: { ownerId, type: WalletType.STREAMER },
      select: StoreCreatorResponse.prismaSelect(),
    });

    if (!store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    return store;
  }

  public async updateCreatorStore(ownerId: string, data: UpdateStoreCreatorBody) {
    const store = await this.prisma.$.store.findFirst({
      select: { id: true },
      where: { ownerId },
    });

    if (!store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    return await this.prisma.$.store.update({
      select: StoreCreatorResponse.prismaSelect(),
      where: { id: store.id },
      data,
    });
  }
}
