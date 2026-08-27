import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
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
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreatePlatformAdminBody } from 'src/exclusive-offers/dto/request/body/create-platform-admin.body';
import { UpdatePlatformAdminBody } from 'src/exclusive-offers/dto/request/body/update-platform-admin.body';
import { FindPlatformIdParams } from 'src/exclusive-offers/dto/request/param/find-platform.param';
import { FindPlatformAdminQuery } from 'src/exclusive-offers/dto/request/query/find-platform.admin.query';
import { PlatformFiltersAdminQuery } from 'src/exclusive-offers/dto/request/query/offer-platform-admin.query';
import { PlatformFilterResponse } from 'src/exclusive-offers/dto/response/platform-filter.response';
import { PlatformResponse } from 'src/exclusive-offers/dto/response/platform.response';
import { PlatformOffersAdminService } from 'src/exclusive-offers/services/platform-admin.service';
import { AllowedAdminPermissions } from '../../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../../libs/common/src/shared/decorators/roles.decorator';

@ApiExcludeController()
@ApiTags('Exclusive Offers Platform [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.OFFERS_MANAGEMENT])
@Controller('admin/exclusive-offers/platform')
export class PlatformOffersAdminController {
  constructor(private readonly platformOffersService: PlatformOffersAdminService) {}

  @ApiOperation({ summary: 'Create creator platform' })
  @UseInterceptors(FileInterceptor('platformIco'))
  @TransformResponse(PlatformResponse)
  @Post('/')
  public async addPlatform(
    @Body() body: CreatePlatformAdminBody,
    @UploadedFile(ImageFilePipe(true)) platformIco: Express.Multer.File,
  ): Promise<PlatformResponse> {
    return await this.platformOffersService.createPlatform(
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
    @Param() params: FindPlatformIdParams,
    @Body() body: UpdatePlatformAdminBody,
    @UploadedFile(ImageFilePipe(true)) platformIco: Express.Multer.File,
  ): Promise<PlatformResponse> {
    return this.platformOffersService.updatePlatform(
      params.platformId,
      Object.assign<typeof body, Pick<typeof body, 'platformIco'>>(body, {
        platformIco: platformIco ?? body.platformIco,
      }),
    );
  }

  @ApiOperation({ summary: 'Delete platform' })
  @ApiConsumes('application/json')
  @TransformResponse(PlatformResponse)
  @Delete('/:platformId')
  public async deleteEvent(@Param() params: FindPlatformIdParams): Promise<PlatformResponse> {
    return await this.platformOffersService.deletePlatform(params.platformId);
  }

  @ApiOperation({ summary: 'Find all offer platforms' })
  @TransformResponse(PaginatedResponse(PlatformResponse))
  @Get('/all')
  public async findCreatorAllProduct(
    @Query() query: FindPlatformAdminQuery,
  ): Promise<PaginatedResponseShape<PlatformResponse>> {
    return this.platformOffersService.getPlatforms(query);
  }

  @ApiOperation({ summary: 'Find all offer platforms [ Filter ]' })
  @TransformResponse(PaginatedResponse(PlatformFilterResponse))
  @Get('/filters')
  public async findCreatorPlatforms(
    @Query() query: PlatformFiltersAdminQuery,
  ): Promise<PaginatedResponseShape<PlatformFilterResponse>> {
    return this.platformOffersService.getPlatformFilter(query);
  }
}
