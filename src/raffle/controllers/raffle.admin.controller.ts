import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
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
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { FindStoreSlugDto } from '../../stores/dto/store-manage/requests/param/find-store.user.param';
import { CreateRaffleAdminBody } from '../dto/requests/body/add-raffle-admin.body';
import { UpdateRaffleAdminBody } from '../dto/requests/body/update-raffle-admin.body';
import { FindRaffleIdParams } from '../dto/requests/params/find-raffle.admin.param';
import { FindStoreRaffleAdminQuery } from '../dto/requests/query/find-raffle.admin.query';
import { StoreRaffleAllAdminResponse } from '../dto/responses/admin/find-raffle-all.admin.response';
import { StoreRaffleAdminResponse } from '../dto/responses/admin/find-raffle.admin.response';
import { RaffleAdminService } from '../services/raffle.admin.service';

@ApiTags('Raffle [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.RAFFLES_MANAGEMENT])
@Controller('/admin/raffle')
export class RaffleAdminController {
  constructor(private raffleAdminService: RaffleAdminService) {}

  @ApiOperation({ summary: 'Add Global Raffle' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseInterceptors(FileInterceptor('raffleImage'))
  @TransformResponse(StoreRaffleAdminResponse)
  @Post('/global')
  public async addGlobalRaffle(
    @Body() body: CreateRaffleAdminBody,
    @UploadedFile(ImageFilePipe(false)) raffleImage?: Express.Multer.File,
  ) {
    return await this.raffleAdminService.addRaffleGlobal(
      Object.assign<typeof body, Pick<typeof body, 'raffleImage'>>(body, {
        raffleImage: raffleImage ?? body.raffleImage,
      }),
    );
  }

  @ApiOperation({ summary: 'Add Streamer Raffle' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseInterceptors(FileInterceptor('raffleImage'))
  @TransformResponse(StoreRaffleAdminResponse)
  @Post('/streamer/:slug')
  public async addStreamerRaffle(
    @Body() body: CreateRaffleAdminBody,
    @Param() params: FindStoreSlugDto,
    @UploadedFile(ImageFilePipe(false)) raffleImage?: Express.Multer.File,
  ) {
    return await this.raffleAdminService.addRaffleStreamer(
      params.slug,
      Object.assign<typeof body, Pick<typeof body, 'raffleImage'>>(body, {
        raffleImage: raffleImage ?? body.raffleImage,
      }),
    );
  }

  @ApiOperation({ summary: 'Find all raffles' })
  @TransformResponse(PaginatedResponse(StoreRaffleAllAdminResponse))
  @Get('/all')
  public async findAllRaffle(
    @Query() query: FindStoreRaffleAdminQuery,
  ): Promise<PaginatedResponseShape<StoreRaffleAllAdminResponse>> {
    return this.raffleAdminService.findAllRaffles(query);
  }

  @ApiOperation({ summary: 'Find one raffle' })
  @TransformResponse(StoreRaffleAdminResponse)
  @Get('/one/:id')
  public async findOneRaffle(@Param() params: FindRaffleIdParams): Promise<StoreRaffleAdminResponse> {
    return this.raffleAdminService.findOneRaffle(params.id);
  }

  @ApiOperation({ summary: 'Update one raffle' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseInterceptors(FileInterceptor('raffleImage'))
  @TransformResponse(StoreRaffleAdminResponse)
  @Patch('/one/:id')
  public async patchOneRaffle(
    @Param() params: FindRaffleIdParams,
    @Body() body: UpdateRaffleAdminBody,
    @UploadedFile(ImageFilePipe(false)) raffleImage?: Express.Multer.File,
  ): Promise<StoreRaffleAdminResponse> {
    return this.raffleAdminService.patchOneRaffle(
      params.id,
      Object.assign<typeof body, Pick<typeof body, 'raffleImage'>>(body, {
        raffleImage: raffleImage ?? body.raffleImage,
      }),
    );
  }
}
