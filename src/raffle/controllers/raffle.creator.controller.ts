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
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { CreateRaffleCreatorBody } from '../dto/requests/body/add-raffle-creator.body';
import { UpdateRaffleCreatorBody } from '../dto/requests/body/update-raffle-creator.body';
import { FindRaffleIdParams } from '../dto/requests/params/find-raffle.admin.param';
import { FindStoreRaffleCreatorQuery } from '../dto/requests/query/find-raffle.creator.query';
import { StoreRaffleAdminResponse } from '../dto/responses/admin/find-raffle.admin.response';
import { StoreRaffleAllCreatorResponse } from '../dto/responses/creator/find-raffle-all.creator.response';
import { StoreRaffleCreatorResponse } from '../dto/responses/creator/find-raffle.creator.response';
import { RaffleCreatorService } from '../services/raffle.creator.service';

@ApiTags('Raffle [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.RAFFLES_MANAGEMENT])
@Controller('/creator/raffle')
export class RaffleCreatorController {
  constructor(private readonly raffleCreatorService: RaffleCreatorService) {}

  @ApiOperation({ summary: 'Add Raffle by creator/streamer' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseInterceptors(FileInterceptor('raffleImage'))
  @TransformResponse(StoreRaffleCreatorResponse)
  @Post('/create')
  public async addStreamerRaffle(
    @Body() body: CreateRaffleCreatorBody,
    @User() user: Express.User,
    @UploadedFile(ImageFilePipe(false)) raffleImage?: Express.Multer.File,
  ): Promise<Partial<StoreRaffleCreatorResponse>> {
    return await this.raffleCreatorService.addRaffleStreamer(
      user.id,
      Object.assign<typeof body, Pick<typeof body, 'raffleImage'>>(body, {
        raffleImage: raffleImage ?? body.raffleImage,
      }),
    );
  }

  @ApiOperation({ summary: 'Find all raffles' })
  @TransformResponse(PaginatedResponse(StoreRaffleAllCreatorResponse))
  @Get('/all')
  public async findAllRaffle(
    @User() user: Express.User,
    @Query() query: FindStoreRaffleCreatorQuery,
  ): Promise<PaginatedResponseShape<StoreRaffleAllCreatorResponse>> {
    return this.raffleCreatorService.findAllRaffles(user.id, query);
  }

  @ApiOperation({ summary: 'Find one raffle' })
  @TransformResponse(StoreRaffleCreatorResponse)
  @Get('/one/:id')
  public async findOneRaffle(
    @User() user: Express.User,
    @Param() params: FindRaffleIdParams,
  ): Promise<StoreRaffleCreatorResponse> {
    return this.raffleCreatorService.findOneRaffle(user.id, params.id);
  }

  @ApiConsumes('application/json', 'multipart/form-data')
  @ApiOperation({ summary: 'Update one raffle' })
  @UseInterceptors(FileInterceptor('raffleImage'))
  @TransformResponse(StoreRaffleAdminResponse)
  @Patch('/one/:id')
  public async patchOneRaffle(
    @Param() params: FindRaffleIdParams,
    @User() user: Express.User,
    @Body() body: UpdateRaffleCreatorBody,
    @UploadedFile(ImageFilePipe(false)) raffleImage?: Express.Multer.File,
  ): Promise<StoreRaffleCreatorResponse> {
    return this.raffleCreatorService.patchOneRaffle(
      user.id,
      params.id,
      Object.assign<typeof body, Pick<typeof body, 'raffleImage'>>(body, {
        raffleImage: raffleImage ?? body.raffleImage,
      }),
    );
  }
}
