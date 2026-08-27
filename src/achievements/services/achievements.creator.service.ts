import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { BadRequestException, Injectable } from '@nestjs/common';
import {
  FindCreatorAchievementsCreatorQuery,
  FindCreatorAchievementsCreatorQuerySort,
} from 'src/achievements/dto/request/query/find-creator-achievements.creator.query';
import { FileType } from 'src/files/files.enum';
import { FilesService } from 'src/files/files.service';
import { CreateAchievementCreatorBody } from '../dto/request/body/create-achievement.creator.body';
import { UpdateAchievementCreatorBody } from '../dto/request/body/update-achievement.creator.body';
import { AchievementUserResponse } from '../dto/response/achievement.user.response';

@Injectable()
export class AchievementsCreatorService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly fileService: FilesService,
  ) {}

  public async createAchievement(userId: string, body: CreateAchievementCreatorBody) {
    const achievementIco = await this.fileService.uploadFile(FileType.ACHIEVEMENT, body.ico);

    return await this.prisma.$.achievement.create({
      data: { name: body.name, description: body.description, ico: achievementIco, creatorId: userId },
      select: AchievementUserResponse.prismaSelect(),
    });
  }

  public async updateAchievement(achievementId: string, userId: string, body: UpdateAchievementCreatorBody) {
    const achievement = await this.prisma.$.achievement.findFirst({
      select: { id: true },
      where: { id: achievementId, creatorId: userId, default: null },
    });

    if (!achievement) {
      throw new BadRequestException({ code: 'ACHIEVEMENT_NOT_FOUND' });
    }

    const achievementIco = body.ico ? await this.fileService.uploadFile(FileType.PLATFORM, body.ico) : Prisma.skip;

    return await this.prisma.$.achievement.update({
      select: AchievementUserResponse.prismaSelect(),
      where: { id: achievement.id },
      data: {
        ico: achievementIco,
        name: body.name ?? Prisma.skip,
        isDeleted: body.isDeleted ?? Prisma.skip,
        description: body.description ?? Prisma.skip,
      },
    });
  }

  public async getAchievements(userId: string, query: FindCreatorAchievementsCreatorQuery) {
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
        OR: [{ creatorId: userId }, { default: { not: null } }],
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

  public async getOneAchievement(userId: string, achievementId: string) {
    const achievement = await this.prisma.$.achievement.findFirst({
      where: { OR: [{ creatorId: userId }, { default: { not: null } }], id: achievementId },
      select: AchievementUserResponse.prismaSelect(),
    });

    if (!achievement) {
      throw new BadRequestException({ code: 'ACHIEVEMENT_NOT_FOUND' });
    }

    return achievement;
  }
}
