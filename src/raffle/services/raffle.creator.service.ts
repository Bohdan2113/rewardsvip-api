import { PrismaService, slugGenerate } from '@app/common';
import { Prisma, StoreRaffle } from '@app/common/prisma/.generated/client';
import { ProductStatus, RaffleStatus, WalletType } from '@app/common/prisma/.generated/enums';
import { PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { BadRequestException, Injectable } from '@nestjs/common';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';

import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { DateTime, Interval } from 'luxon';
import { Decimal } from '../../../libs/common/src/prisma/.generated/internal/prismaNamespace';
import { CreateRaffleCreatorBody } from '../dto/requests/body/add-raffle-creator.body';
import { UpdateRaffleCreatorBody } from '../dto/requests/body/update-raffle-creator.body';
import {
  FindRaffleCreatorQuerySort,
  FindStoreRaffleCreatorQuery,
} from '../dto/requests/query/find-raffle.creator.query';
import { StoreRaffleAllCreatorResponse } from '../dto/responses/creator/find-raffle-all.creator.response';
import { StoreRaffleCreatorResponse } from '../dto/responses/creator/find-raffle.creator.response';
import { QueueName, QueueTask } from '../raffle.enum';
import { RaffleNotificationsService } from './raffle.notifications.service';

@Injectable()
export class RaffleCreatorService {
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

  public async createRaffle(
    data: CreateRaffleCreatorBody,
    args: { id: string; storeId: string; price: Decimal; ownerId: string },
  ): Promise<Partial<StoreRaffleCreatorResponse>> {
    const interval = Interval.fromDateTimes(data.startAt, data.endAt);

    if (DateTime.fromJSDate(data.endAt) < DateTime.now()) {
      throw new BadRequestException({ code: 'RAFFLE_ALREADY_ENDED' });
    }
    if (DateTime.fromJSDate(data.startAt) > DateTime.fromJSDate(data.endAt)) {
      throw new BadRequestException({ code: 'INVALID_DATE_INTERVAL' });
    }
    if (interval.toDuration().as('minutes') < 10) {
      throw new BadRequestException({ code: 'RAFFLE_INTERVAL_LESS_THEN_TEN_MINUTE' });
    }

    const { prizeSlug, raffleImage, ...rest } = data;
    const slug = slugGenerate({ name: data.name, suffix: 4 });
    const raffleImageUrl = raffleImage ? await this.uploadRaffleFile(raffleImage) : Prisma.skip;

    const saved = await this.prisma.$.storeRaffle.create({
      select: {
        ...StoreRaffleCreatorResponse.prismaSelect(),
        owner: { select: { username: true, id: true, subscribers: { select: { subscriberId: true } } } },
      },
      data: {
        ...rest,
        slug,
        status: RaffleStatus.PENDING,
        prizeId: args.id,
        storeId: args.storeId,
        ownerId: args.ownerId,
        raffleImage: raffleImageUrl,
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

  public async addRaffleStreamer(
    ownerId: string,
    data: CreateRaffleCreatorBody,
  ): Promise<Partial<StoreRaffleCreatorResponse>> {
    const store = await this.prisma.$.store.findFirst({
      select: { id: true },
      where: { ownerId, type: WalletType.STREAMER },
    });

    if (!store) {
      throw new BadRequestException({ code: 'STORE_NOT_FOUND' });
    }

    const product = await this.prisma.$.storeProduct.findFirst({
      where: {
        isDeleted: false,
        storeId: store.id,
        slug: data.prizeSlug,
        status: ProductStatus.ACTIVE,
        store: { type: WalletType.STREAMER },
      },
    });

    if (!product) {
      throw new BadRequestException({ code: 'STORE_PRODUCT_NOT_FOUND' });
    }

    return await this.createRaffle(data, { ...product, ownerId });
  }

  public async findAllRaffles(
    ownerId: string,
    query: FindStoreRaffleCreatorQuery,
  ): Promise<PaginatedResponseShape<StoreRaffleAllCreatorResponse>> {
    const search: Prisma.StoreRaffleWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { slug: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const where: Prisma.StoreRaffleFindManyArgs['where'] = {
      ownerId,
      status: { in: query.status ?? Prisma.skip },
      type: { in: query.type ?? Prisma.skip },
      OR: query.search ? search : Prisma.skip,
    };

    const order: Record<FindRaffleCreatorQuerySort, Prisma.StoreRaffleOrderByWithRelationInput> = {
      [FindRaffleCreatorQuerySort.NAME]: { name: query.sortOrder },
      [FindRaffleCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
      [FindRaffleCreatorQuerySort.START_AT]: { startAt: query.sortOrder },
      [FindRaffleCreatorQuerySort.END_AT]: { endAt: query.sortOrder },
    };

    const { data, total } = await this.prisma.$.storeRaffle.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: where,
        orderBy: order[query.sort],
        select: StoreRaffleAllCreatorResponse.prismaSelect(),
      },
    );

    return { data: data.map((item) => ({ ...item, entries: item._count.raffleTicket })), total };
  }

  public async findOneRaffle(ownerId: string, id: string): Promise<StoreRaffleCreatorResponse> {
    const raffle = await this.prisma.$.storeRaffle.findFirst({
      where: { id, ownerId },
      select: StoreRaffleCreatorResponse.prismaSelect(),
    });

    if (!raffle) {
      throw new BadRequestException({ code: 'RAFFLE_NOT_FOUND_OR_NOT_AVAILABLE' });
    }

    return { ...raffle, entries: raffle._count.raffleTicket };
  }

  public async patchOneRaffle(
    ownerId: string,
    id: string,
    body: UpdateRaffleCreatorBody,
  ): Promise<StoreRaffleCreatorResponse> {
    const { raffleImage, ...rest } = body;

    const exists = await this.prisma.$.storeRaffle.findFirst({
      where: { id: id, status: { not: RaffleStatus.FINISHED } },
      select: { id: true, startAt: true, endAt: true },
    });

    if (!exists) {
      throw new BadRequestException({ code: 'RAFFLE_NOT_FOUND_OR_NOT_AVAILABLE' });
    }

    const interval = Interval.fromDateTimes(body.startAt || exists.startAt, body.endAt || exists.endAt);

    if (DateTime.fromJSDate(body.endAt ?? exists.endAt) < DateTime.now()) {
      throw new BadRequestException({ code: 'RAFFLE_ALREADY_ENDED' });
    }
    if (DateTime.fromJSDate(body.startAt ?? exists.startAt) > DateTime.fromJSDate(body.endAt ?? exists.endAt)) {
      throw new BadRequestException({ code: 'INVALID_DATE_INTERVAL' });
    }
    if (interval.toDuration().as('minutes') < 10) {
      throw new BadRequestException({ code: 'RAFFLE_INTERVAL_LESS_THEN_TEN_MINUTE' });
    }

    const saved = await this.prisma.$.storeRaffle.update({
      where: { id, ownerId },
      select: StoreRaffleCreatorResponse.prismaSelect(),
      data: {
        startAt: body.startAt ?? Prisma.skip,
        endAt: body.status === RaffleStatus.FINISHED ? new Date() : (body.endAt ?? Prisma.skip),

        name: body.name ?? Prisma.skip,
        description: body.description ?? Prisma.skip,
        entryCost: body.entryCost ?? Prisma.skip,
        maxEntries: body.maxEntries ?? Prisma.skip,
        type: body.type ?? Prisma.skip,
        maxEntriesPerUser: body.maxEntriesPerUser ?? Prisma.skip,
        minEntriesLevel: body.minEntriesLevel ?? Prisma.skip,
        winnersQuantity: body.winnersQuantity ?? Prisma.skip,
        hidePrize: body.hidePrize ?? Prisma.skip,
        rules: body.rules ?? Prisma.skip,
        additionalGemsEntryCost: body.additionalGemsEntryCost ?? Prisma.skip,
        autoRecreate: body.autoRecreate ?? Prisma.skip,
        slug: body.name ? slugGenerate({ name: body.name, suffix: 4 }) : Prisma.skip,
        raffleImage: body.raffleImage ? await this.uploadRaffleFile(body.raffleImage) : Prisma.skip,
      },
    });

    await this.queue.remove(crypto.createHash('md5').update(QueueTask.START_RAFFLE).update(saved.id).digest('hex'));
    await this.queue.remove(crypto.createHash('md5').update(QueueTask.END_RAFFLE).update(saved.id).digest('hex'));

    await this.queue.add(QueueTask.START_RAFFLE, saved, {
      jobId: crypto.createHash('md5').update(QueueTask.START_RAFFLE).update(saved.id).digest('hex'),
      delay: DateTime.fromJSDate(saved.startAt).diffNow('milliseconds').as('milliseconds'),
    });
    await this.queue.add(QueueTask.END_RAFFLE, saved, {
      jobId: crypto.createHash('md5').update(QueueTask.END_RAFFLE).update(saved.id).digest('hex'),
      delay: DateTime.fromJSDate(saved.endAt).diffNow('milliseconds').as('milliseconds'),
    });

    return { ...saved, entries: saved._count.raffleTicket };
  }
}
