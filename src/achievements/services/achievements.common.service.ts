import { PrismaService } from '@app/common';
import { PrismaTransaction } from '@app/common/prisma/prisma.types';
import { BadRequestException, Injectable } from '@nestjs/common';

@Injectable()
export class AchievementsCommonService {
  constructor(private readonly prisma: PrismaService) {}

  public async giveAnAchievement(
    userId: string,
    achievementId: string,
    tx: PrismaTransaction = this.prisma.$,
  ): Promise<void> {
    const [achievement, user] = await Promise.all([
      tx.achievement.findUnique({ where: { id: achievementId }, select: { id: true } }),
      tx.user.findUnique({ where: { id: userId }, select: { id: true } }),
    ]);

    if (!achievement) {
      throw new BadRequestException({ code: 'ACHIEVEMENT_NOT_FOUND' });
    }

    if (!user) {
      throw new BadRequestException({ code: 'USER_NOT_FOUND' });
    }

    await tx.userAchievement.upsert({
      where: { achievementId_userId: { achievementId, userId } },
      update: { count: { increment: 1 } },
      create: { userId, achievementId },
      select: { id: true },
    });
  }
}
