import { PrismaService, slugGenerate } from '@app/common';
import { Prisma, StoreRaffle } from '@app/common/prisma/.generated/client';
import { ProductStatus, RaffleStatus, WalletType } from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { DateTime, Interval } from 'luxon';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { CreateRaffleAdminBody } from '../dto/requests/body/add-raffle-admin.body';
import { UpdateRaffleAdminBody } from '../dto/requests/body/update-raffle-admin.body';
import { FindRaffleAdminQuerySort, FindStoreRaffleAdminQuery } from '../dto/requests/query/find-raffle.admin.query';
import { StoreRaffleAllAdminResponse } from '../dto/responses/admin/find-raffle-all.admin.response';
import { StoreRaffleAdminResponse } from '../dto/responses/admin/find-raffle.admin.response';
import { QueueName, QueueTask } from '../raffle.enum';
import { RaffleNotificationsService } from './raffle.notifications.service';

@Injectable()
export class RaffleAdminService {
  constructor(
    @InjectQueue(QueueName.RAFFLES_QUEUE)
    private readonly queue: Queue<Pick<StoreRaffle, 'id'>, QueueTask>,
    private readonly prisma: PrismaService,
    private readonly filesService: FilesService,
    private readonly raffleNotificationsService: RaffleNotificationsService,
  ) {}

  private async uploadRaffleFile(raffleImage: Express.Multer.File): Promise<string> {
    return await this.filesService.uploadFile(FileType.PRODUCT, raffleImage);
  }

  async createRaffle<D extends CreateRaffleAdminBody>(
    data: D,
    args: {
      storeId: string;
      price: Decimal | string;
      ownerId?: string;
    },
  ) {
    const interval = Interval.fromDateTimes(data.startAt, data.endAt);

    if (interval.toDuration().as('minutes') < 10) {
      throw new BadRequestException({ code: 'RAFFLE_INTERVAL_LESS_THEN_TEN_MINUTE' });
    }

    const slug = slugGenerate({ name: data.name, suffix: 4 });
    const raffleImageUrl = data.raffleImage ? await this.uploadRaffleFile(data.raffleImage) : Prisma.skip;

    const saved = await this.prisma.$.storeRaffle.create({
      select: StoreRaffleAdminResponse.prismaSelect(),
      data: {
        ...(({ prizeId, raffleImage, ...rest }) => rest)(data),
        slug,
        status: RaffleStatus.PENDING,
        storeId: args.storeId,
        prizeId: data.prizeId,
        raffleImage: raffleImageUrl,
        ownerId: args.ownerId ?? Prisma.skip,
        autoRecreate: data.autoRecreate ?? Prisma.skip,
        additionalGemsEntryCost: data.additionalGemsEntryCost ?? Prisma.skip,
      },
    });

    await this.queue.add(QueueTask.START_RAFFLE, saved, {
      jobId: crypto.createHash('md5').update(QueueTask.START_RAFFLE).update(saved.id).digest('hex'),
      delay: DateTime.fromJSDate(saved.startAt).diffNow('milliseconds').as('milliseconds'),
    });
    await this.queue.add(QueueTask.END_RAFFLE, saved, {
      jobId: crypto.createHash('md5').update(QueueTask.END_RAFFLE).update(saved.id).digest('hex'),
      delay: DateTime.fromJSDate(saved.endAt).diffNow('milliseconds').as('milliseconds'),
    });

    return saved;
  }

  public async addRaffleGlobal(data: CreateRaffleAdminBody) {
    const product = await this.prisma.$.storeProduct.findFirst({
      where: {
        id: data.prizeId,
        isDeleted: false,
        status: ProductStatus.ACTIVE,
        store: { type: WalletType.GENERAL },
      },
    });

    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    return await this.createRaffle(data, product);
  }

  public async addRaffleStreamer(storeSlug: string, data: CreateRaffleAdminBody) {
    const product = await this.prisma.$.storeProduct.findFirst({
      select: { store: { select: { ownerId: true } }, storeId: true, price: true },
      where: {
        id: data.prizeId,
        isDeleted: false,
        status: ProductStatus.ACTIVE,
        store: { slug: storeSlug, type: WalletType.STREAMER },
      },
    });

    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    return await this.createRaffle(data, { ...product, ownerId: product.store.ownerId! });
  }

  public async findAllRaffles(
    query: FindStoreRaffleAdminQuery,
  ): Promise<PaginatedResponseShape<StoreRaffleAllAdminResponse>> {
    const search: Prisma.StoreRaffleWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { slug: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.StoreRaffleFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      status: { in: query.status ?? Prisma.skip },
      type: { in: query.type ?? Prisma.skip },
      store: { ownerId: { in: query.ownerId ?? Prisma.skip }, slug: { in: query.storeSlug ?? Prisma.skip } },
    };

    const order: Record<FindRaffleAdminQuerySort, Prisma.StoreRaffleOrderByWithRelationInput> = {
      [FindRaffleAdminQuerySort.ID]: { id: query.sortOrder },
      [FindRaffleAdminQuerySort.NAME]: { name: query.sortOrder },
      [FindRaffleAdminQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
      [FindRaffleAdminQuerySort.START_AT]: { startAt: query.sortOrder },
      [FindRaffleAdminQuerySort.END_AT]: { endAt: query.sortOrder },
    };

    const { data, total } = await this.prisma.$.storeRaffle.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: StoreRaffleAllAdminResponse.prismaSelect(),
      },
    );

    return { data: data.map((item) => ({ ...item, entries: item._count.raffleTicket })), total };
  }

  public async findOneRaffle(id: string): Promise<StoreRaffleAdminResponse> {
    const raffle = await this.prisma.$.storeRaffle.findUnique({
      where: { id },
      select: StoreRaffleAdminResponse.prismaSelect(),
    });

    if (!raffle) {
      throw new BadRequestException({ code: 'RAFFLE_NOT_FOUND_OR_NOT_AVAILABLE' });
    }

    return { ...raffle, entries: raffle._count.raffleTicket };
  }

  public async patchOneRaffle(id: string, data: UpdateRaffleAdminBody): Promise<StoreRaffleAdminResponse> {
    const exists = await this.prisma.$.storeRaffle.findFirst({
      where: { id: id, status: { not: RaffleStatus.FINISHED } },
      select: { id: true, startAt: true, endAt: true },
    });

    if (!exists) {
      throw new BadRequestException({ code: 'RAFFLE_NOT_FOUND_OR_NOT_AVAILABLE' });
    }

    const interval = Interval.fromDateTimes(data.startAt || exists.startAt, data.endAt || exists.endAt);

    if (interval.toDuration().as('minutes') < 10) {
      throw new BadRequestException({ code: 'RAFFLE_INTERVAL_LESS_THEN_TEN_MINUTE' });
    }

    const updated = await this.prisma.$.storeRaffle.update({
      select: StoreRaffleAdminResponse.prismaSelect(),
      where: { id },
      data: {
        name: data.name ?? Prisma.skip,
        description: data.description ?? Prisma.skip,
        entryCost: data.entryCost ?? Prisma.skip,
        maxEntries: data.maxEntries ?? Prisma.skip,
        type: data.type ?? Prisma.skip,
        maxEntriesPerUser: data.maxEntriesPerUser ?? Prisma.skip,
        minEntriesLevel: data.minEntriesLevel ?? Prisma.skip,
        winnersQuantity: data.winnersQuantity ?? Prisma.skip,
        hidePrize: data.hidePrize ?? Prisma.skip,
        startAt: data.startAt ?? Prisma.skip,
        endAt: data.endAt ?? Prisma.skip,
        rules: data.rules ?? Prisma.skip,
        additionalGemsEntryCost: data.additionalGemsEntryCost ?? Prisma.skip,
        autoRecreate: data.autoRecreate ?? Prisma.skip,
        slug: data.name ? slugGenerate({ name: data.name, suffix: 4 }) : Prisma.skip,
        raffleImage: data.raffleImage ? await this.uploadRaffleFile(data.raffleImage) : Prisma.skip,
      },
    });

    await this.queue.remove(crypto.createHash('md5').update(QueueTask.START_RAFFLE).update(updated.id).digest('hex'));
    await this.queue.remove(crypto.createHash('md5').update(QueueTask.END_RAFFLE).update(updated.id).digest('hex'));

    await this.queue.add(QueueTask.START_RAFFLE, updated, {
      jobId: crypto.createHash('md5').update(QueueTask.START_RAFFLE).update(updated.id).digest('hex'),
      delay: DateTime.fromJSDate(updated.startAt).diffNow('milliseconds').as('milliseconds'),
    });
    await this.queue.add(QueueTask.END_RAFFLE, updated, {
      jobId: crypto.createHash('md5').update(QueueTask.END_RAFFLE).update(updated.id).digest('hex'),
      delay: DateTime.fromJSDate(updated.endAt).diffNow('milliseconds').as('milliseconds'),
    });

    return { ...updated, entries: updated._count.raffleTicket };
  }
}
