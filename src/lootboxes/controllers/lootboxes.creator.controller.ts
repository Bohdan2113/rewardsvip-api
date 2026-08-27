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
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { StaffPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { ImageFilePipe } from '../../../libs/common/src/shared/pipes/image-file.pipe';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateLootboxCreatorBody } from '../dto/requests/body/create-lootbox.creator.body';
import { UpdateLootboxCreatorBody } from '../dto/requests/body/update-lootbox.creator.body';
import { LootboxesByIdCommonParams } from '../dto/requests/params/lootboxes-by-id.common.params';
import { LootboxesBySlugCommonParams } from '../dto/requests/params/lootboxes-by-slug.common.params';
import { LootboxesHistoryCommonParams } from '../dto/requests/params/lootboxes-history.common.params';
import { FindLootboxesOpenHistoryUserQuery } from '../dto/requests/query/find-lootboxes-open-history.public.query';
import { FindLootboxesCreatorQuery } from '../dto/requests/query/find-lootboxes.creator.query';
import { LootboxIdentityPublicResponse } from '../dto/responses/lootbox-identity.public.response';
import { LootboxOpenHistoryUserResponse } from '../dto/responses/lootbox-open-history.user.response';
import { LootboxesCreatorService } from '../services/lootboxes.creator.service';

@ApiTags('Lootboxes [AS CREATOR]')
@Controller('/creator/lootboxes')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.LOOTBOXES_MANAGEMENT])
export class LootboxesCreatorController {
  constructor(private readonly lootboxesCreatorService: LootboxesCreatorService) {}

  @ApiOperation({ summary: 'Find lootboxes' })
  @TransformResponse(PaginatedResponse(LootboxIdentityPublicResponse))
  @Get('/all')
  public async findManyLootboxes(
    @User() user: Express.User,
    @Query() query: FindLootboxesCreatorQuery,
  ): Promise<PaginatedResponseShape<LootboxIdentityPublicResponse>> {
    return await this.lootboxesCreatorService.findAllLootboxes(user.id, query);
  }

  @ApiOperation({ summary: 'Find one lootbox by ID' })
  @TransformResponse(LootboxIdentityPublicResponse)
  @Get('/one/by-id/:lootboxId')
  public async findOneLootboxById(
    @User() user: Express.User,
    @Param() params: LootboxesByIdCommonParams,
  ): Promise<LootboxIdentityPublicResponse> {
    return await this.lootboxesCreatorService.findOneLootboxById(user.id, params.lootboxId);
  }

  @ApiOperation({ summary: 'Find one lootbox by SLUG' })
  @TransformResponse(LootboxIdentityPublicResponse)
  @Get('/one/by-slug/:lootboxSlug')
  public async findOneLootbox(
    @User() user: Express.User,
    @Param() params: LootboxesBySlugCommonParams,
  ): Promise<LootboxIdentityPublicResponse> {
    return await this.lootboxesCreatorService.findOneLootboxBySlug(user.id, params.lootboxSlug);
  }

  @ApiOperation({ summary: 'Find open lootbox history' })
  @TransformResponse(PaginatedResponse(LootboxOpenHistoryUserResponse))
  @Get('/open-history/all')
  public async findManyLootboxesOpenHistory(
    @User() user: Express.User,
    @Query() query: FindLootboxesOpenHistoryUserQuery,
  ): Promise<PaginatedResponseShape<LootboxOpenHistoryUserResponse>> {
    return await this.lootboxesCreatorService.findAllLootboxesHistory(user.id, query);
  }

  @ApiOperation({ summary: 'Find one lootbox history' })
  @TransformResponse(LootboxOpenHistoryUserResponse)
  @Get('/open-history/one/:historyId')
  public async findOneLootboxesOpenHistory(
    @User() user: Express.User,
    @Param() params: LootboxesHistoryCommonParams,
  ): Promise<LootboxOpenHistoryUserResponse> {
    return await this.lootboxesCreatorService.findOneLootboxHistory(user.id, params.historyId);
  }

  @ApiOperation({ summary: 'Create lootbox' })
  @TransformResponse(LootboxIdentityPublicResponse)
  @UseInterceptors(FileInterceptor('image'))
  @Post('/one')
  public async createeLootbox(
    @User() user: Express.User,
    @Body() body: CreateLootboxCreatorBody,
    @UploadedFile(ImageFilePipe(false)) image?: Express.Multer.File,
  ): Promise<LootboxIdentityPublicResponse> {
    return await this.lootboxesCreatorService.createLootbox(
      user.id,
      Object.assign<typeof body, Pick<typeof body, 'image'>>(body, { image: image ?? body.image }),
    );
  }

  @ApiOperation({ summary: 'Update lootbox' })
  @TransformResponse(LootboxIdentityPublicResponse)
  @UseInterceptors(FileInterceptor('image'))
  @Patch('/one/:lootboxId')
  public async updateLootbox(
    @User() user: Express.User,
    @Param() params: LootboxesByIdCommonParams,
    @Body() body: UpdateLootboxCreatorBody,
    @UploadedFile(ImageFilePipe(false)) image?: Express.Multer.File,
  ): Promise<LootboxIdentityPublicResponse> {
    return await this.lootboxesCreatorService.updateLootbox(
      user.id,
      params.lootboxId,
      Object.assign<typeof body, Pick<typeof body, 'image'>>(body, { image: image ?? body.image }),
    );
  }
}
