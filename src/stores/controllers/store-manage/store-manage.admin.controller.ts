import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Get, Param, ParseIntPipe, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { UpdateStoreAdminBody } from 'src/stores/dto/store-manage/requests/body/update-store.admin.body';
import { FindStoreIdDto } from 'src/stores/dto/store-manage/requests/param/find-store.admin.param';
import { FindStoresAdminQuery } from 'src/stores/dto/store-manage/requests/query/find-stores.admin.query';
import { StoreAdminResponse } from 'src/stores/dto/store-manage/responses/find-stores.admin.response';
import { StoreAdminService } from 'src/stores/services/store-manage/store.admin.service';

@ApiTags('Store Manage [AS ADMIN]')
@Controller('/admin/store-manage')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.STORES_MANAGEMENT])
export class StoreAdminController {
  constructor(private readonly storeAdminService: StoreAdminService) {}

  @ApiOperation({ summary: 'Find all stores' })
  @TransformResponse(PaginatedResponse(StoreAdminResponse))
  @Get('/all')
  public async findAllStores(
    @Query() query: FindStoresAdminQuery,
  ): Promise<PaginatedResponseShape<StoreAdminResponse>> {
    return this.storeAdminService.findAllStores(query);
  }

  @ApiOperation({ summary: 'Find one store' })
  @TransformResponse(StoreAdminResponse)
  @Get('/one/:id')
  public async findOneStore(@Param() param: FindStoreIdDto): Promise<StoreAdminResponse> {
    return this.storeAdminService.findOneStore(param.id);
  }

  @ApiOperation({ summary: 'Update one store' })
  @ApiConsumes('application/json')
  @TransformResponse(StoreAdminResponse)
  @Patch('/one/:id')
  @ApiOperation({ summary: 'Update a store' })
  public async updateProduct(
    @Param('id', ParseIntPipe) id: string,
    @Body() dto: UpdateStoreAdminBody,
  ): Promise<StoreAdminResponse> {
    return this.storeAdminService.updateStore(id, dto);
  }
}
