import { PrismaService, slugGenerate } from '@app/common';
import { Prisma, StoreRaffle } from '@app/common/prisma/.generated/client';
import { InventoryItemSource, RaffleStatus } from '@app/common/prisma/.generated/enums';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { InjectQueue } from '@nestjs/bullmq';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { DateTime, Interval } from 'luxon';
import { MurLock } from 'murlock';
import { WebSocketEvent } from 'src/websockets/websockets.enum';
import { WebSocketsGateway } from 'src/websockets/websockets.gateway';
import { QueueName, QueueTask } from '../raffle.enum';
import { RaffleNotificationsService } from './raffle.notifications.service';

@Injectable()
export class RaffleSystemService {
  constructor(
    @InjectQueue(QueueName.RAFFLES_QUEUE)
    private readonly queue: Queue<Pick<StoreRaffle, 'id'>, QueueTask>,
    private readonly prisma: PrismaService,
    private readonly websockets: WebSocketsGateway,
    private readonly raffleNotificationsService: RaffleNotificationsService,
  ) {}

  private readonly logger = new Logger(RaffleSystemService.name);

  public calculateTicketsDistribution(
    tickets: Pick<Prisma.RaffleTicketModel, 'id' | 'userId' | 'ticketNumber'>[],
    count: number,
  ): typeof tickets {
    return Array.from({ length: Math.min(count, tickets.length) }).reduce<typeof tickets>((winners) => {
      const space = tickets.filter((ti) => winners.every((wi) => ti.id !== wi.id && ti.userId !== wi.userId));
      return winners.concat(space[crypto.randomInt(0, space.length)]);
    }, []);
  }

  @MurLock(10000, 'raffle-start', 'raffleId')
  public async startRaffle(raffleId: string) {
    const raffle = await this.prisma.$.storeRaffle.findFirst({
      where: { id: raffleId, status: RaffleStatus.PENDING },
      select: { id: true, status: true },
    });

    if (!raffle) {
      return this.logger.log(`Raffle not found:`, raffleId);
    }

    return await this.prisma.$.$transaction(async (tx) => {
      const updated = await tx.storeRaffle.update({
        select: { id: true, status: true },
        where: { id: raffle.id },
        data: { status: RaffleStatus.ACTIVE },
      });

      await this.raffleNotificationsService.sendRaffleNewNotification(updated, tx);
    });
  }

  @MurLock(10000, 'raffle-complete', 'raffleId')
  public async completeRaffle(raffleId: string) {
    const raffle = await this.prisma.$.storeRaffle.findFirst({
      where: { id: raffleId, status: { not: RaffleStatus.FINISHED } },
      select: {
        id: true,
        status: true,
        autoRecreate: true,
        winnersQuantity: true,
        raffleTicket: { select: { id: true, userId: true, ticketNumber: true } },
      },
    });

    if (!raffle) {
      return this.logger.log(`Raffle not found:`, raffleId);
    }

    const distribution = this.calculateTicketsDistribution(raffle.raffleTicket, raffle.winnersQuantity);

    return await this.prisma.$.$transaction(async (tx) => {
      const updated = await tx.storeRaffle.update({
        where: { id: raffleId, status: { not: RaffleStatus.FINISHED } },
        data: { autoRecreate: false, status: RaffleStatus.FINISHED },
        select: {
          id: true,
          slug: true,
          name: true,
          status: true,
          autoRecreate: true,
          prize: { select: { id: true, price: true } },
        },
      });

      const tickets = await tx.raffleTicket.updateManyAndReturn({
        where: { raffleId, ticketNumber: { in: distribution.map((ticket) => ticket.ticketNumber) } },
        data: { isWinner: true },
      });

      const items = tickets.map<Prisma.InventoryItemCreateManyInput>((ticket) => {
        return {
          userId: ticket.userId,
          storeRaffleId: updated.id,
          price: updated.prize.price,
          storeProductId: updated.prize.id,
          source: InventoryItemSource.RAFFLE,
        };
      });

      await tx.inventoryItem.createMany({ data: items, skipDuplicates: true });

      await this.websockets.sendToUsers(
        items.map((item) => item.userId),
        WebSocketEvent.INVENTORY_UPDATED,
      );

      if (raffle.autoRecreate) {
        await this.recreateRaffle(updated.id, tx);
      }

      await this.raffleNotificationsService.sendRaffleResultPostedNotification(updated, tx);
      await this.raffleNotificationsService.sendRaffleWonNotification(updated, tx);
    });
  }

  @MurLock(10000, 'raffle-recreate', 'raffleId')
  public async recreateRaffle(raffleId: string, tx: PrismaTransaction) {
    const raffle = await tx.storeRaffle.findFirst({
      where: { id: raffleId, status: RaffleStatus.FINISHED },
      omit: { id: true, createdAt: true, updatedAt: true },
    });

    if (!raffle) {
      throw new BadRequestException({ code: 'RAFFLE_NOT_FOUND_OR_NOT_AVAILABLE' });
    }

    const interval = Interval.fromDateTimes(raffle.startAt, raffle.endAt).toDuration();

    const created = await tx.storeRaffle.create({
      select: { id: true, startAt: true, endAt: true },
      data: {
        ...raffle,

        autoRecreate: true,
        status: RaffleStatus.PENDING,
        slug: slugGenerate({ name: raffle.name, suffix: 4 }),
        startAt: DateTime.fromJSDate(raffle.endAt).toJSDate(),
        endAt: DateTime.fromJSDate(raffle.endAt).plus(interval).toJSDate(),
      },
    });

    await this.queue.add(QueueTask.START_RAFFLE, created, {
      jobId: crypto.createHash('md5').update(QueueTask.START_RAFFLE).update(created.id).digest('hex'),
      delay: DateTime.fromJSDate(created.startAt).diffNow('milliseconds').as('milliseconds'),
    });
    await this.queue.add(QueueTask.END_RAFFLE, created, {
      jobId: crypto.createHash('md5').update(QueueTask.END_RAFFLE).update(created.id).digest('hex'),
      delay: DateTime.fromJSDate(created.endAt).diffNow('milliseconds').as('milliseconds'),
    });
  }
}
