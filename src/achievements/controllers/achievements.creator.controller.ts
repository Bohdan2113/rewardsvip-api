import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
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
import { FindCreatorAchievementsCreatorQuery } from 'src/achievements/dto/request/query/find-creator-achievements.creator.query';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { CreateAchievementCreatorBody } from '../dto/request/body/create-achievement.creator.body';
import { UpdateAchievementCreatorBody } from '../dto/request/body/update-achievement.creator.body';
import { AchievementIdParam } from '../dto/request/params/achievement.param';
import { AchievementUserResponse } from '../dto/response/achievement.user.response';
import { AchievementsCreatorService } from '../services/achievements.creator.service';

@ApiTags('Achievements [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.ACHIEVEMENTS_MANAGEMENT])
@Controller('/creator/achievements')
export class AchievementsCreatorController {
  constructor(private readonly achievementsService: AchievementsCreatorService) {}

  @ApiOperation({ summary: 'Create Achievement' })
  @UseInterceptors(FileInterceptor('ico'))
  @TransformResponse(AchievementUserResponse)
  @Post('/')
  public async createAchievement(
    @User() user: Express.User,
    @Body() body: CreateAchievementCreatorBody,
    @UploadedFile(ImageFilePipe(true)) ico: Express.Multer.File,
  ): Promise<AchievementUserResponse> {
    return this.achievementsService.createAchievement(
      user.id,
      Object.assign<typeof body, Pick<typeof body, 'ico'>>(body, { ico: ico ?? body.ico }),
    );
  }

  @ApiOperation({ summary: 'Find all Achievements' })
  @TransformResponse(PaginatedResponse(AchievementUserResponse))
  @Get('/all')
  public async getAchievements(
    @User() user: Express.User,
    @Query() query: FindCreatorAchievementsCreatorQuery,
  ): Promise<PaginatedResponseShape<AchievementUserResponse>> {
    return await this.achievementsService.getAchievements(user.id, query);
  }

  @ApiOperation({ summary: 'Update Achievement' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseInterceptors(FileInterceptor('ico'))
  @TransformResponse(AchievementUserResponse)
  @Patch('/:achievementId')
  public async updateAchievements(
    @Param() param: AchievementIdParam,
    @User() user: Express.User,
    @Body() body: UpdateAchievementCreatorBody,
    @UploadedFile(ImageFilePipe(false)) ico?: Express.Multer.File,
  ): Promise<AchievementUserResponse> {
    return await this.achievementsService.updateAchievement(
      param.achievementId,
      user.id,
      Object.assign<typeof body, Pick<typeof body, 'ico'>>(body, { ico: ico ?? body.ico }),
    );
  }

  @ApiOperation({ summary: 'Find one Creator Achievement' })
  @TransformResponse(AchievementUserResponse)
  @Get('/:achievementId')
  public async getOneAchievements(
    @User() user: Express.User,
    @Param() param: AchievementIdParam,
  ): Promise<AchievementUserResponse> {
    return await this.achievementsService.getOneAchievement(user.id, param.achievementId);
  }
}
