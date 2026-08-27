import { UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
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
import { StaffPermission } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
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
import { SubscriberIdParams } from '../dto/request/param/subscriber-id.param';
import { ChallengesCommonQuery } from '../dto/request/query/challenges.query';
import { ChallengeResponse } from '../dto/response/challenge.response';
import { ChallengeUserResponse } from '../dto/response/challenge.user.response';
import { WagerFilterResponse } from '../dto/response/wager.filter.response';
import { ChallengeCreateSchema } from '../dto/swagger-schema/body.schema';
import { ChallengesCreatorService } from '../services/challenges-creator.service';

@ApiTags('Challenges [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.CHALLENGES_MANAGEMENT])
@Controller('/creator/challenges')
export class ChallengesCreatorController {
  constructor(
    private readonly challengesService: ChallengesCreatorService,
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
  @ApiOperation({ summary: 'Add Creator Store Challenge' })
  @ApiBody(ChallengeCreateSchema)
  @TransformResponse(ChallengeResponse)
  @UseInterceptors(FileInterceptor('imgUrl'))
  @Post('/')
  public async create(
    @User() user: Express.User,
    @Body() body: CreateChallengeBody,
    @UploadedFile(ImageFilePipe(false)) imgUrl: Express.Multer.File,
  ): Promise<ChallengeResponse> {
    return await this.challengesService.createChallenge(
      user,
      Object.assign<typeof body, Pick<typeof body, 'imgUrl'>>(body, { imgUrl: imgUrl ?? body.imgUrl }),
    );
  }

  @ApiOperation({ summary: 'Add Creator Store Challenge' })
  @TransformResponse(ChallengeResponse)
  @UseInterceptors(FileInterceptor('imgUrl'))
  @Patch('/:challengeId')
  public async update(
    @User() user: Express.User,
    @Param() param: ChallengeIdParams,
    @Body() body: UpdateChallengeBody,
    @UploadedFile(ImageFilePipe(false)) imgUrl: Express.Multer.File,
  ): Promise<ChallengeResponse> {
    return await this.challengesService.updateChallenge(
      user,
      param.challengeId,
      Object.assign<typeof body, Pick<typeof body, 'imgUrl'>>(body, { imgUrl: imgUrl ?? body.imgUrl }),
    );
  }

  @ApiOperation({ summary: 'Add Creator Store Challenge' })
  @TransformResponse(ChallengeResponse)
  @Delete('/:challengeId')
  public async delete(@User() user: Express.User, @Param() param: ChallengeIdParams): Promise<ChallengeResponse> {
    return await this.challengesService.deleteChallenge(user, param.challengeId);
  }

  @ApiOperation({ summary: 'Get Creator All Store Challenge' })
  @TransformResponse(PaginatedResponse(ChallengeResponse))
  @Get('/all')
  public async getAll(
    @User() user: Express.User,
    @Query() query: ChallengesCommonQuery,
  ): Promise<PaginatedResponseShape<ChallengeResponse>> {
    return await this.challengesService.getAllChallenges(user, query);
  }

  @ApiOperation({ summary: 'Get All Subscriber Challenges' })
  @TransformResponse(PaginatedResponse(ChallengeUserResponse))
  @Get('/all/subscriber-challenges/:subscriberId')
  public async getAllSubscriberChallenges(
    @User() user: Express.User,
    @Param() param: SubscriberIdParams,
    @Query() query: ChallengesCommonQuery,
  ): Promise<PaginatedResponseShape<ChallengeUserResponse>> {
    return await this.challengesService.getAllSubscriberChallenges(param.subscriberId, user, query);
  }

  @ApiOperation({ summary: 'Get All Wager Reward Filters' })
  @TransformResponse(WagerFilterResponse)
  @Get('/all/wager-reward-filters')
  public async getAllWagerRewardFilter(@User() user: Express.User): Promise<WagerFilterResponse[]> {
    return await this.challengesService.getAllWagerRewardFilter(user);
  }

  @ApiOperation({ summary: 'Get Creator One Store Challenge' })
  @TransformResponse(ChallengeResponse)
  @Get('/one/:challengeId')
  public async getOne(@User() user: Express.User, @Param() param: ChallengeIdParams): Promise<ChallengeResponse> {
    return await this.challengesService.getOneChallenge(user, param.challengeId);
  }

  @ApiOperation({ summary: 'Get Creator Discord Guilds' })
  @TransformResponse(ChallengeDiscordGuildsResponse)
  @Get('/discord-guilds')
  public async getAllDiscordGuilds(@User() user: Express.User) {
    return await this.challengesIntegrationService.getOwnDiscordGuild(user.id);
  }
}
