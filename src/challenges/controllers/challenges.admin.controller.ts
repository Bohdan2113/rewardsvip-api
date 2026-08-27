import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { ImageFilePipe } from '@app/common/shared/pipes/image-file.pipe';
import {
  Body,
  Controller,
  Delete,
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
import { ApiBody, ApiExtraModels, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ChallengeDiscordGuildsResponse } from 'src/challenges/dto/response/discord-guilds.response';
import { ChallengesExternalService } from 'src/challenges/services/challenges-external.service';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateChallengeAdminBody } from '../dto/request/body/create-challenge-admin.body';
import { CreateChallengeBody } from '../dto/request/body/create-challenge.body';
import { ChallengeDiscordBody } from '../dto/request/body/providers/external/discord.body';
import { ChallengeKickBody } from '../dto/request/body/providers/external/kick.body';
import { ChallengeOtherBody } from '../dto/request/body/providers/external/other.body';
import { ChallengeTwitchBody } from '../dto/request/body/providers/external/twitch.body';
import { ChallengeWagerBody } from '../dto/request/body/providers/external/wager.body';
import { ChallengeLevelBody } from '../dto/request/body/providers/internal/level.body';
import { ChallengeLoginBody } from '../dto/request/body/providers/internal/login.body';
import { ChallengeProfileBody } from '../dto/request/body/providers/internal/profile.body';
import { UpdateChallengeBody } from '../dto/request/body/update-challenge.body';
import { ChallengeIdParams } from '../dto/request/param/challenge-id.param';
import { CreatorIdParams } from '../dto/request/param/creator-id.param';
import { UserChallengeParams } from '../dto/request/param/user-challenge.param';
import { ChallengesUserAdminQuery } from '../dto/request/query/challenges-admin.query';
import { ChallengesCommonQuery } from '../dto/request/query/challenges.query';
import { ChallengeResponse } from '../dto/response/challenge.response';
import { ChallengeUserResponse } from '../dto/response/challenge.user.response';
import { ChallengeCreateSchema } from '../dto/swagger-schema/body.schema';
import { ChallengesAdminService } from '../services/challenges-admin.service';

@ApiTags('Challenges [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CHALLENGES_MANAGAMENT])
@Controller('/admin/challenges')
export class ChallengesAdminController {
  constructor(
    private readonly challengesAdminService: ChallengesAdminService,
    private readonly challengesIntegrationService: ChallengesExternalService,
  ) {}

  @ApiExtraModels(
    ChallengeDiscordBody,
    ChallengeKickBody,
    ChallengeOtherBody,
    ChallengeTwitchBody,
    ChallengeWagerBody,
    ChallengeLevelBody,
    ChallengeLoginBody,
    ChallengeProfileBody,
  )
  @ApiOperation({ summary: 'Create Admin Store Challenge' })
  @ApiBody(ChallengeCreateSchema)
  @TransformResponse(ChallengeResponse)
  @Post('/')
  public async create(@User() user: Express.User, @Body() body: CreateChallengeAdminBody): Promise<ChallengeResponse> {
    return await this.challengesAdminService.createAdminChallenge(user, body);
  }

  @ApiExtraModels(
    ChallengeDiscordBody,
    ChallengeKickBody,
    ChallengeOtherBody,
    ChallengeTwitchBody,
    ChallengeWagerBody,
    ChallengeLevelBody,
    ChallengeLoginBody,
    ChallengeProfileBody,
  )
  @ApiOperation({ summary: 'Create Creator Store Challenge' })
  @ApiBody(ChallengeCreateSchema)
  @TransformResponse(ChallengeResponse)
  @UseInterceptors(FileInterceptor('imgUrl'))
  @Post('/one/:creatorId')
  public async createCreatorChallenge(
    @Param() param: CreatorIdParams,
    @Body() body: CreateChallengeBody,
    @UploadedFile(ImageFilePipe(false)) imgUrl: Express.Multer.File,
  ): Promise<ChallengeResponse> {
    return await this.challengesAdminService.createCreatorStoreChallenge(
      param.creatorId,
      Object.assign<typeof body, Pick<typeof body, 'imgUrl'>>(body, { imgUrl: imgUrl ?? body.imgUrl }),
    );
  }

  @ApiOperation({ summary: 'Update Any Store Challenge' })
  @UseInterceptors(FileInterceptor('imgUrl'))
  @TransformResponse(ChallengeResponse)
  @Patch('one/:challengeId')
  public async update(
    @Param() param: ChallengeIdParams,
    @Body() body: UpdateChallengeBody,
    @UploadedFile(ImageFilePipe(false)) imgUrl: Express.Multer.File,
  ): Promise<ChallengeResponse> {
    return await this.challengesAdminService.updateChallenge(
      param.challengeId,
      Object.assign<typeof body, Pick<typeof body, 'imgUrl'>>(body, { imgUrl: imgUrl ?? body.imgUrl }),
    );
  }

  @ApiOperation({ summary: 'Delete Any Store Challenge' })
  @TransformResponse(ChallengeResponse)
  @Delete('one/:challengeId')
  public async delete(@Param() param: ChallengeIdParams): Promise<ChallengeResponse> {
    return await this.challengesAdminService.deleteChallenge(param.challengeId);
  }

  @ApiOperation({ summary: 'Get Any One Store Challenge' })
  @TransformResponse(ChallengeResponse)
  @Get('/one/:challengeId')
  public async getOne(@Param() param: ChallengeIdParams): Promise<ChallengeResponse> {
    return await this.challengesAdminService.getOneChallenge(param.challengeId);
  }

  @ApiOperation({ summary: 'Get All Admin Store Challenge' })
  @TransformResponse(PaginatedResponse(ChallengeResponse))
  @Get('/all')
  public async getAll(@Query() query: ChallengesCommonQuery): Promise<PaginatedResponseShape<ChallengeResponse>> {
    return await this.challengesAdminService.getAllChallenges(query);
  }

  @ApiOperation({ summary: 'Get All Creator Store Challenges' })
  @TransformResponse(PaginatedResponse(ChallengeResponse))
  @Get('/all/creator/:creatorId')
  public async getAllCreatorChallenges(
    @Param() param: CreatorIdParams,
    @Query() query: ChallengesCommonQuery,
  ): Promise<PaginatedResponseShape<ChallengeResponse>> {
    return await this.challengesAdminService.getAllCreatorChallenges(param.creatorId, query);
  }

  @ApiOperation({ summary: 'Get All User Challenge By Creator' })
  @TransformResponse(PaginatedResponse(ChallengeUserResponse))
  @Get('/all/user/:creatorId/:userId')
  public async getAllUserChallenges(
    @Query() query: ChallengesUserAdminQuery,
    @Param() param: UserChallengeParams,
  ): Promise<PaginatedResponseShape<ChallengeUserResponse>> {
    return await this.challengesAdminService.getAllUserChallenges(param.creatorId, param.userId, query);
  }

  @ApiOperation({ summary: 'Get Creator Discord Guilds' })
  @TransformResponse(ChallengeDiscordGuildsResponse)
  @Get('/all/creator/:creatorId/discord-guilds')
  public async getAllDiscordGuilds(@Param() param: CreatorIdParams) {
    return await this.challengesIntegrationService.getOwnDiscordGuild(param.creatorId);
  }
}
