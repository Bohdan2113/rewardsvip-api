import { PrismaService } from '@app/common';
import { Prisma } from '@app/common/prisma/.generated/client';
import { BadRequestException, Injectable } from '@nestjs/common';
import { FindUserAchievementsUserQuery } from 'src/achievements/dto/request/query/find-user-achievements.user.query';
import { UserAchievementUserResponse } from '../dto/response/user-achievement.user.response';

@Injectable()
export class AchievementsUserService {
  constructor(private readonly prisma: PrismaService) {}

  public async getAchievements(userId: string, query: FindUserAchievementsUserQuery) {
    return await this.prisma.$.userAchievement.findManyWithCount(
      { skip: query.skip, take: query.take },
      {
        select: UserAchievementUserResponse.prismaSelect(),
        where: { userId, achievement: { creatorId: { in: query.creatorIds ?? Prisma.skip } } },
      },
    );
  }

  public async getOneAchievements(userId: string, achievementId: string) {
    const achievement = await this.prisma.$.userAchievement.findFirst({
      where: { userId, achievementId },
      select: UserAchievementUserResponse.prismaSelect(),
    });

    if (!achievement) {
      throw new BadRequestException({ code: 'ACHIEVEMENT_NOT_FOUND' });
    }

    return achievement;
  }
}
