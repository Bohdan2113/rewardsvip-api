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
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { ImageFilePipe } from '../../../libs/common/src/shared/pipes/image-file.pipe';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateLootboxAdminBody } from '../dto/requests/body/create-lootbox.admin.body';
import { UpdateLootboxCreatorBody } from '../dto/requests/body/update-lootbox.creator.body';
import { LootboxesByIdCommonParams } from '../dto/requests/params/lootboxes-by-id.common.params';
import { LootboxesBySlugCommonParams } from '../dto/requests/params/lootboxes-by-slug.common.params';
import { LootboxesHistoryCommonParams } from '../dto/requests/params/lootboxes-history.common.params';
import { FindLootboxesOpenHistoryUserQuery } from '../dto/requests/query/find-lootboxes-open-history.public.query';
import { FindLootboxesCreatorQuery } from '../dto/requests/query/find-lootboxes.creator.query';
import { LootboxIdentityPublicResponse } from '../dto/responses/lootbox-identity.public.response';
import { LootboxOpenHistoryUserResponse } from '../dto/responses/lootbox-open-history.user.response';
import { LootboxesAdminService } from '../services/lootboxes.admin.service';

@ApiTags('Lootboxes [AS ADMIN]')
@Controller('/admin/lootboxes')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.LOOTBOXES_MANAGEMENT])
export class LootboxesAdminController {
  constructor(private readonly lootboxesAdminService: LootboxesAdminService) {}

  @ApiOperation({ summary: 'Find lootboxes' })
  @TransformResponse(PaginatedResponse(LootboxIdentityPublicResponse))
  @Get('/all')
  public async findManyLootboxes(
    @Query() query: FindLootboxesCreatorQuery,
  ): Promise<PaginatedResponseShape<LootboxIdentityPublicResponse>> {
    return await this.lootboxesAdminService.findAllLootboxes(query);
  }

  @ApiOperation({ summary: 'Find one lootbox by ID' })
  @TransformResponse(LootboxIdentityPublicResponse)
  @Get('/one/by-id/:lootboxId')
  public async findOneLootboxById(@Param() params: LootboxesByIdCommonParams): Promise<LootboxIdentityPublicResponse> {
    return await this.lootboxesAdminService.findOneLootboxById(params.lootboxId);
  }

  @ApiOperation({ summary: 'Find one lootbox by SLUG' })
  @TransformResponse(LootboxIdentityPublicResponse)
  @Get('/one/by-slug/:lootboxSlug')
  public async findOneLootbox(@Param() params: LootboxesBySlugCommonParams): Promise<LootboxIdentityPublicResponse> {
    return await this.lootboxesAdminService.findOneLootboxBySlug(params.lootboxSlug);
  }

  @ApiOperation({ summary: 'Find open lootbox history' })
  @TransformResponse(PaginatedResponse(LootboxOpenHistoryUserResponse))
  @Get('/open-history/all')
  public async findManyLootboxesOpenHistory(
    @Query() query: FindLootboxesOpenHistoryUserQuery,
  ): Promise<PaginatedResponseShape<LootboxOpenHistoryUserResponse>> {
    return await this.lootboxesAdminService.findAllLootboxesHistory(query);
  }

  @ApiOperation({ summary: 'Find one lootbox history' })
  @TransformResponse(LootboxOpenHistoryUserResponse)
  @Get('/open-history/one/:historyId')
  public async findOneLootboxesOpenHistory(
    @Param() params: LootboxesHistoryCommonParams,
  ): Promise<LootboxOpenHistoryUserResponse> {
    return await this.lootboxesAdminService.findOneLootboxHistory(params.historyId);
  }

  @ApiOperation({ summary: 'Create lootbox' })
  @TransformResponse(LootboxIdentityPublicResponse)
  @UseInterceptors(FileInterceptor('image'))
  @Post('/one')
  public async createeLootbox(
    @Body() body: CreateLootboxAdminBody,
    @UploadedFile(ImageFilePipe(false)) image?: Express.Multer.File,
  ): Promise<LootboxIdentityPublicResponse> {
    return await this.lootboxesAdminService.createLootbox(
      Object.assign<typeof body, Pick<typeof body, 'image'>>(body, { image: image ?? body.image }),
    );
  }

  @ApiOperation({ summary: 'Update lootbox' })
  @TransformResponse(LootboxIdentityPublicResponse)
  @UseInterceptors(FileInterceptor('image'))
  @Patch('/one/:lootboxId')
  public async updateLootbox(
    @Param() params: LootboxesByIdCommonParams,
    @Body() body: UpdateLootboxCreatorBody,
    @UploadedFile(ImageFilePipe(false)) image?: Express.Multer.File,
  ): Promise<LootboxIdentityPublicResponse> {
    return await this.lootboxesAdminService.updateLootbox(
      params.lootboxId,
      Object.assign<typeof body, Pick<typeof body, 'image'>>(body, { image: image ?? body.image }),
    );
  }
}
