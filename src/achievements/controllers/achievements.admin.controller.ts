import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { ImageFilePipe } from '@app/common/shared/pipes/image-file.pipe';
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreateAchievementAdminBody } from '../dto/request/body/create-achievement.admin.body';
import { UpdateAchievementAdminBody } from '../dto/request/body/update-achievement.admin.body';
import { AchievementIdParam } from '../dto/request/params/achievement.param';
import { FindCreatorAchievementsAdminQuery } from '../dto/request/query/find-creator-achievements.admin.query';
import { FindUserAchievementsAdminQuery } from '../dto/request/query/find-user-achievements.admin.query';
import { AchievementUserResponse } from '../dto/response/achievement.user.response';
import { UserAchievementUserResponse } from '../dto/response/user-achievement.user.response';
import { AchievementsAdminService } from '../services/achievements.admin.service';

@ApiTags('Achievements [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CREATORS_MANAGEMENT])
@Controller('/admin/achievements')
export class AchievementsAdminController {
  constructor(private readonly achievementsService: AchievementsAdminService) {}

  @ApiOperation({ summary: 'Create Creator Achievement' })
  @UseInterceptors(FileInterceptor('ico'))
  @TransformResponse(AchievementUserResponse)
  @Post('/')
  public async createAchievement(
    @Body() body: CreateAchievementAdminBody,
    @UploadedFile(ImageFilePipe(true)) ico: Express.Multer.File,
  ): Promise<AchievementUserResponse> {
    return this.achievementsService.createAchievement(
      Object.assign<typeof body, Pick<typeof body, 'ico'>>(body, { ico: ico ?? body.ico }),
    );
  }

  @ApiOperation({ summary: 'Find all Creator Achievements' })
  @TransformResponse(PaginatedResponse(AchievementUserResponse))
  @Get('/all/creator')
  public async getCreatorAchievements(
    @Query() query: FindCreatorAchievementsAdminQuery,
  ): Promise<PaginatedResponseShape<AchievementUserResponse>> {
    return await this.achievementsService.getCreatorAchievements(query);
  }

  @ApiOperation({ summary: 'Find all User Achievements' })
  @TransformResponse(PaginatedResponse(UserAchievementUserResponse))
  @Get('/all/user')
  public async getUserAchievements(
    @Query() query: FindUserAchievementsAdminQuery,
  ): Promise<PaginatedResponseShape<UserAchievementUserResponse>> {
    return await this.achievementsService.getUserAchievements(query);
  }

  @ApiOperation({ summary: 'Update Creator Achievement' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseInterceptors(FileInterceptor('ico'))
  @TransformResponse(AchievementUserResponse)
  @Patch('/one/:achievementId')
  public async updateAchievements(
    @Param() param: AchievementIdParam,
    @Body() body: UpdateAchievementAdminBody,
    @UploadedFile(ImageFilePipe(false)) ico?: Express.Multer.File,
  ): Promise<AchievementUserResponse> {
    return await this.achievementsService.updateAchievement(
      param.achievementId,
      Object.assign<typeof body, Pick<typeof body, 'ico'>>(body, { ico: ico ?? body.ico }),
    );
  }

  @ApiOperation({ summary: 'Find one Creator Achievement' })
  @TransformResponse(AchievementUserResponse)
  @Get('/one/creator/:achievementId')
  public async getOneCreatorAchievements(@Param() param: AchievementIdParam): Promise<AchievementUserResponse> {
    return await this.achievementsService.getOneCreatorAchievement(param.achievementId);
  }

  @ApiOperation({ summary: 'Find one User Achievement' })
  @TransformResponse(UserAchievementUserResponse)
  @Get('/one/user/:achievementId')
  public async getOneUserAchievements(@Param() param: AchievementIdParam): Promise<UserAchievementUserResponse> {
    return await this.achievementsService.getOneUserAchievement(param.achievementId);
  }
}
