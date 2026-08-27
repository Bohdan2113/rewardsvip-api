import { Prisma, TransactionTag, UserRole, WalletType } from '@app/common/prisma/.generated/client';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { BadRequestException, Injectable } from '@nestjs/common';
import { MurLock } from 'murlock';
import { PrismaService } from '../../../libs/common/src';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { SubscriptionStatisticCreatorResponse } from '../../subscriptions/dto/responses/subscription-statistic.creator.response';
import { TransactionCommonService } from '../../transactions/services/transaction.common.service';
import { WalletUserResponse } from '../../wallets/dto/response/wallet.user.response';
import { ChangeBalanceCreatorBody } from '../dto/requests/body/change-balance.creator.body';
import { CreateUserNoteCreatorBody } from '../dto/requests/body/create-user-note.creator.body';
import { UpdateUserNoteCreatorBody } from '../dto/requests/body/update-user-note.creator.body';
import {
  FindUsersNotesCreatorQuery,
  FindUsersNotesCreatorQuerySort,
} from '../dto/requests/query/find-users-notes.creator.query';
import { FindUsersCreatorQuery, FindUsersCreatorQuerySort } from '../dto/requests/query/find-users.creator.query';
import { UserNoteCreatorResponse } from '../dto/responses/user-note.creator.response';
import { UserCreatorResponse } from '../dto/responses/user.creator.response';

@Injectable()
export class UsersCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly transactionsService: TransactionCommonService,
  ) {}

  public async findAllUsers(
    creatorId: string,
    query: FindUsersCreatorQuery,
  ): Promise<PaginatedResponseShape<UserCreatorResponse>> {
    const search: Prisma.UserWhereInput[] = [
      { email: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { username: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { settings: { siteTitle: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } } },
    ];

    const where: Prisma.UserFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      roles: { has: UserRole.USER },
      subscriptions: { some: { subscribedToId: creatorId } },
      oauthTokens: query.providers ? { some: { provider: { in: query.providers } } } : Prisma.skip,
      casinoReferrals: query.casinos
        ? {
            some: {
              providerId: { in: query.casinos },
              subscriptionReferral: { subscription: { subscribedToId: creatorId } },
            },
          }
        : Prisma.skip,
    };

    const order: Record<FindUsersCreatorQuerySort, Prisma.UserOrderByWithRelationInput> = {
      [FindUsersCreatorQuerySort.ID]: { id: query.sortOrder },
      [FindUsersCreatorQuerySort.EMAIL]: { email: query.sortOrder },
      [FindUsersCreatorQuerySort.USERNAME]: { username: query.sortOrder },
      [FindUsersCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindUsersCreatorQuerySort.LAST_LOGIN_AT]: { lastLoginAt: query.sortOrder },
    };

    return await this.prisma.$.user.findManyWithCount(
      { take: query.take, skip: query.skip },
      { where, orderBy: order[query.sort], select: UserCreatorResponse.prismaSelect(creatorId) },
    );
  }

  public async findOneUser(creatorId: string, userId: string): Promise<UserCreatorResponse> {
    const profile = await this.prisma.$.user.findUnique({
      select: UserCreatorResponse.prismaSelect(creatorId),
      where: { id: userId, subscriptions: { some: { subscribedToId: creatorId } }, roles: { has: UserRole.USER } },
    });

    if (!profile) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    return profile;
  }

  public async findUserStatistic(creatorId: string, userId: string): Promise<SubscriptionStatisticCreatorResponse> {
    const statistic = await this.prisma.$.subscriptionStatistic.findFirst({
      select: SubscriptionStatisticCreatorResponse.prismaSelect(),
      where: { subscription: { subscriberId: userId, subscribedToId: creatorId } },
    });

    if (!statistic) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
    }

    return statistic;
  }

  @MurLock(5000, 'wallet-balance-change', 'creatorId', 'userId')
  public async changeUserBalance(
    creatorId: string,
    userId: string,
    body: ChangeBalanceCreatorBody,
  ): Promise<WalletUserResponse> {
    const wallet = await this.prisma.$.wallet.findFirst({
      select: { id: true, storeId: true },
      where: { store: { ownerId: creatorId, type: WalletType.STREAMER }, userId, type: WalletType.STREAMER },
    });

    if (!wallet) {
      throw new BadRequestException({ code: 'WALLET_NOT_FOUND' });
    }

    return await this.prisma.$.$transaction(async (tx) => {
      await this.transactionsService.createWalletTransaction(
        { type: body.type, reason: body.reason, tag: TransactionTag.ADMIN, amount: new Decimal(body.points).abs() },
        { userId, type: WalletType.STREAMER, storeId: wallet.storeId },
        tx,
      );

      return await tx.wallet.findFirstOrThrow({
        select: WalletUserResponse.prismaSelect(),
        where: { userId, type: WalletType.STREAMER, storeId: wallet.storeId },
      });
    });
  }

  public async findUserNotes(
    creatorId: string,
    userId: string,
    query: FindUsersNotesCreatorQuery,
  ): Promise<PaginatedResponseShape<UserNoteCreatorResponse>> {
    const search: Prisma.UserNoteWhereInput[] = [
      { note: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
      { tags: { has: query.search ?? Prisma.skip } },
    ];

    const where: Prisma.UserNoteFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      subscription: { subscribedToId: creatorId, subscriberId: userId },
    };

    const order: Record<FindUsersNotesCreatorQuerySort, Prisma.UserNoteOrderByWithRelationInput> = {
      [FindUsersNotesCreatorQuerySort.ID]: { id: query.sortOrder },
      [FindUsersNotesCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindUsersNotesCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
    };

    return this.prisma.$.userNote.findManyWithCount(
      { skip: query.skip, take: query.take },
      { select: UserNoteCreatorResponse.prismaSelect(), orderBy: order[query.sort], where: where },
    );
  }

  public async findUserNote(creatorId: string, userNoteId: string): Promise<UserNoteCreatorResponse> {
    const note = await this.prisma.$.userNote.findFirst({
      select: UserNoteCreatorResponse.prismaSelect(),
      where: { id: userNoteId, subscription: { subscribedToId: creatorId } },
    });

    if (!note) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOTE_NOT_FOUND' });
    }

    return note;
  }

  public async createUserNote(
    creatorId: string,
    staffId: string | undefined,
    userId: string,
    body: CreateUserNoteCreatorBody,
  ): Promise<UserNoteCreatorResponse> {
    const subscription = await this.prisma.$.subscription.findFirst({
      select: { id: true },
      where: { subscriberId: userId, subscribedToId: creatorId },
    });

    if (!subscription) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOT_FOUND' });
    }

    return await this.prisma.$.userNote.create({
      select: UserNoteCreatorResponse.prismaSelect(),
      data: {
        userId: userId,
        staffId: staffId ?? Prisma.skip,
        subscriptionId: subscription.id,
        note: body.note,
        tags: body.tags,
      },
    });
  }

  public async updateUserNote(
    creatorId: string,
    userNoteId: string,
    body: UpdateUserNoteCreatorBody,
  ): Promise<UserNoteCreatorResponse> {
    const note = await this.prisma.$.userNote.findFirst({
      select: { id: true },
      where: { id: userNoteId, subscription: { subscribedToId: creatorId } },
    });

    if (!note) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOTE_NOT_FOUND' });
    }

    return await this.prisma.$.userNote.update({
      where: { id: note.id },
      select: UserNoteCreatorResponse.prismaSelect(),
      data: { note: body.note ?? Prisma.skip, tags: body.tags ?? Prisma.skip },
    });
  }

  public async deleteUserNote(creatorId: string, userNoteId: string): Promise<UserNoteCreatorResponse> {
    const note = await this.prisma.$.userNote.findFirst({
      select: { id: true },
      where: { id: userNoteId, subscription: { subscribedToId: creatorId } },
    });

    if (!note) {
      throw new BadRequestException({ code: 'SUBSCRIPTION_NOTE_NOT_FOUND' });
    }

    return await this.prisma.$.userNote.delete({
      select: UserNoteCreatorResponse.prismaSelect(),
      where: { id: note.id },
    });
  }
}
