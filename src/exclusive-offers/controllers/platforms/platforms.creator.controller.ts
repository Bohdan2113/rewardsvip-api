import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '@app/common/shared/decorators/staff-permissions.decorator';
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
import { ApiConsumes, ApiExcludeController, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreatePlatformBody } from 'src/exclusive-offers/dto/request/body/create-platform.body';
import { UpdatePlatformBody } from 'src/exclusive-offers/dto/request/body/update-platform.body';
import { FindPlatformIdParams } from 'src/exclusive-offers/dto/request/param/find-platform.param';
import { FindPlatformCreatorQuery } from 'src/exclusive-offers/dto/request/query/find-platform.creator.query';
import { PlatformFilterResponse } from 'src/exclusive-offers/dto/response/platform-filter.response';
import { PlatformResponse } from 'src/exclusive-offers/dto/response/platform.response';
import { PlatformOffersCreatorService } from 'src/exclusive-offers/services/platform-creator.service';
import { AuthGuard } from '../../../auth/guards/auth.guard';

@ApiExcludeController()
@ApiTags('Exclusive Offers Platform [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.OFFERS_MANAGEMENT])
@Controller('creator/exclusive-offers/platform')
export class PlatformOffersCreatorController {
  constructor(private readonly platformOffersService: PlatformOffersCreatorService) {}

  @ApiOperation({ summary: 'Create creator platform' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseInterceptors(FileInterceptor('platformIco'))
  @TransformResponse(PlatformResponse)
  @Post('/')
  public async addPlatform(
    @User() user: Express.User,
    @Body() body: CreatePlatformBody,
    @UploadedFile(ImageFilePipe(true)) platformIco: Express.Multer.File,
  ): Promise<PlatformResponse> {
    return await this.platformOffersService.createPlatform(
      user.id,
      Object.assign<typeof body, Pick<typeof body, 'platformIco'>>(body, {
        platformIco: platformIco ?? body.platformIco,
      }),
    );
  }

  @ApiOperation({ summary: 'Update a platform' })
  @ApiConsumes('application/json')
  @TransformResponse(PlatformResponse)
  @UseInterceptors(FileInterceptor('platformIco'))
  @Patch('/:platformId')
  public async updatePlatform(
    @User() user: Express.User,
    @Param() params: FindPlatformIdParams,
    @Body() body: UpdatePlatformBody,
    @UploadedFile(ImageFilePipe(false)) platformIco?: Express.Multer.File,
  ): Promise<PlatformResponse> {
    return this.platformOffersService.updatePlatform(
      params.platformId,
      user.id,
      Object.assign<typeof body, Pick<typeof body, 'platformIco'>>(body, {
        platformIco: platformIco ?? body.platformIco,
      }),
    );
  }

  @ApiOperation({ summary: 'Find all offer platforms' })
  @TransformResponse(PaginatedResponse(PlatformResponse))
  @Get('/all')
  public async findCreatorAllPlatforms(
    @User() user: Express.User,
    @Query() query: FindPlatformCreatorQuery,
  ): Promise<PaginatedResponseShape<PlatformResponse>> {
    return this.platformOffersService.getPlatforms(user.id, query);
  }

  @ApiOperation({ summary: 'Find all offer creator platforms [ Filter ]' })
  @TransformResponse(PlatformFilterResponse, true)
  @Get('/filters')
  public async findCreatorPlatforms(@User() user: Express.User): Promise<PlatformFilterResponse[]> {
    return this.platformOffersService.getPlatformFilter(user.id);
  }

  @ApiOperation({ summary: 'Delete platform' })
  @ApiConsumes('application/json')
  @TransformResponse(PlatformResponse)
  @Delete('/:platformId')
  public async deleteEvent(
    @Param() params: FindPlatformIdParams,
    @User() user: Express.User,
  ): Promise<PlatformResponse> {
    return await this.platformOffersService.deletePlatform(user.id, params.platformId);
  }
}
