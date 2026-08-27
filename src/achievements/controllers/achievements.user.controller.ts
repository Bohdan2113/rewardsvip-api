import { UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FindUserAchievementsUserQuery } from 'src/achievements/dto/request/query/find-user-achievements.user.query';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { AchievementIdParam } from '../dto/request/params/achievement.param';
import { UserAchievementUserResponse } from '../dto/response/user-achievement.user.response';
import { AchievementsUserService } from '../services/achievements.user.service';

@ApiTags('Achievements [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/achievements')
export class AchievementsUserController {
  constructor(private readonly achievementsService: AchievementsUserService) {}

  @ApiOperation({ summary: 'Find all User Achievements' })
  @TransformResponse(PaginatedResponse(UserAchievementUserResponse))
  @Get('/all')
  public async getAchievements(
    @User() user: Express.User,
    @Query() query: FindUserAchievementsUserQuery,
  ): Promise<PaginatedResponseShape<UserAchievementUserResponse>> {
    return await this.achievementsService.getAchievements(user.id, query);
  }

  @ApiOperation({ summary: 'Find one User Achievement' })
  @TransformResponse(UserAchievementUserResponse)
  @Get('/one/:achievementId')
  public async getOneAchievements(
    @User() user: Express.User,
    @Param() param: AchievementIdParam,
  ): Promise<UserAchievementUserResponse> {
    return await this.achievementsService.getOneAchievements(user.id, param.achievementId);
  }
}
