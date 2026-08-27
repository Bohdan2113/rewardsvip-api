import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { BadRequestException, Injectable } from '@nestjs/common';
import { FindCreatorAchievementsCreatorQuerySort } from 'src/achievements/dto/request/query/find-creator-achievements.creator.query';
import { CreateAchievementAdminBody } from '../dto/request/body/create-achievement.admin.body';
import { UpdateAchievementAdminBody } from '../dto/request/body/update-achievement.admin.body';
import { FindCreatorAchievementsAdminQuery } from '../dto/request/query/find-creator-achievements.admin.query';
import { FindUserAchievementsAdminQuery } from '../dto/request/query/find-user-achievements.admin.query';
import { AchievementUserResponse } from '../dto/response/achievement.user.response';
import { UserAchievementUserResponse } from '../dto/response/user-achievement.user.response';
import { AchievementsCreatorService } from './achievements.creator.service';
import { AchievementsUserService } from './achievements.user.service';

@Injectable()
export class AchievementsAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly achievementsService: AchievementsCreatorService,
    private readonly achievementsUserService: AchievementsUserService,
  ) {}

  public async createAchievement(body: CreateAchievementAdminBody) {
    const creator = await this.prisma.$.user.findUnique({ select: { id: true }, where: { id: body.creatorId } });

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }

    return await this.achievementsService.createAchievement(creator.id, body);
  }

  public async updateAchievement(achievementId: string, body: UpdateAchievementAdminBody) {
    const creator = await this.prisma.$.user.findUnique({
      select: { id: true },
      where: { id: body.creatorId },
    });

    if (!creator) {
      throw new BadRequestException({ code: 'CREATOR_NOT_FOUND' });
    }

    return await this.achievementsService.updateAchievement(achievementId, creator.id, body);
  }

  public async getCreatorAchievements(query: FindCreatorAchievementsAdminQuery) {
    const search: Prisma.AchievementWhereInput[] = [
      { name: { contains: query.search ?? Prisma.skip, mode: 'insensitive' } },
    ];

    const order: Record<FindCreatorAchievementsCreatorQuerySort, Prisma.AchievementOrderByWithRelationInput> = {
      [FindCreatorAchievementsCreatorQuerySort.CREATED_AT]: { createdAt: query.sortOrder },
      [FindCreatorAchievementsCreatorQuerySort.UPDATED_AT]: { updatedAt: query.sortOrder },
      [FindCreatorAchievementsCreatorQuerySort.NAME]: { name: query.sortOrder },
    };

    const where: Prisma.AchievementFindManyArgs['where'] = {
      OR: query.search ? search : Prisma.skip,
      isDeleted: query.isDeleted ?? Prisma.skip,
      AND: {
        OR: [{ creatorId: { in: query.creatorIds ?? Prisma.skip } }, { default: { not: null } }],
        default: typeof query.isDefault === 'boolean' ? (query.isDefault ? { not: null } : null) : Prisma.skip,
      },
    };

    return await this.prisma.$.achievement.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        select: AchievementUserResponse.prismaSelect(),
        orderBy: order[query.sort],
        where: where,
      },
    );
  }

  public async getUserAchievements(query: FindUserAchievementsAdminQuery) {
    return await this.prisma.$.userAchievement.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        where: { userId: { in: query.userIds ?? Prisma.skip } },
        select: UserAchievementUserResponse.prismaSelect(),
      },
    );
  }

  public async getOneCreatorAchievement(achievementId: string) {
    const achievement = await this.prisma.$.achievement.findUnique({
      where: { id: achievementId },
      select: AchievementUserResponse.prismaSelect(),
    });

    if (!achievement) {
      throw new BadRequestException({ code: 'ACHIEVEMENT_NOT_FOUND' });
    }

    return achievement;
  }

  public async getOneUserAchievement(achievementId: string) {
    const achievement = await this.prisma.$.userAchievement.findUnique({
      where: { id: achievementId },
      select: UserAchievementUserResponse.prismaSelect(),
    });

    if (!achievement) {
      throw new BadRequestException({ code: 'ACHIEVEMENT_NOT_FOUND' });
    }

    return achievement;
  }
}
