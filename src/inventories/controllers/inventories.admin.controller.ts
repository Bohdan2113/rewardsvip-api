import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateInventoryItemAdminParams } from '../dto/requests/params/create-inventory-item.admin.params';
import { UpdateInventoryItemCreatorBody } from '../dto/requests/body/update-inventory-item.creator.body';
import { InventoryItemCommonParams } from '../dto/requests/params/inventory-item.common.params';
import { FindInventoryItemsCreatorQuery } from '../dto/requests/query/find-inventory-items.creator.query';
import { InventoryItemCreatorResponse } from '../dto/responses/inventory-item.creator.response';
import { InventoriesAdminService } from '../services/inventories.admin.service';

@ApiTags('Inventory [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.INVENTORIES_MANAGEMENT])
@Controller('/admin/inventories')
export class InventoriesAdminController {
  constructor(private readonly inventoriesAdminService: InventoriesAdminService) {}

  @ApiOperation({ summary: 'Find all inventory items' })
  @TransformResponse(PaginatedResponse(InventoryItemCreatorResponse))
  @Get('/all')
  public async findAllItems(
    @Query() query: FindInventoryItemsCreatorQuery,
  ): Promise<PaginatedResponseShape<InventoryItemCreatorResponse>> {
    return await this.inventoriesAdminService.findAllItems(query);
  }

  @ApiOperation({ summary: 'Find one inventory item by ID' })
  @TransformResponse(InventoryItemCreatorResponse)
  @Get('/by-id/:itemId')
  public async findOneItemById(@Param() params: InventoryItemCommonParams): Promise<InventoryItemCreatorResponse> {
    return await this.inventoriesAdminService.findOneItemById(params.itemId);
  }

  @ApiOperation({ summary: 'Create one inventory item' })
  @TransformResponse(InventoryItemCreatorResponse)
  @Post('/')
  public async createOneItem(@Param() params: CreateInventoryItemAdminParams): Promise<InventoryItemCreatorResponse> {
    return await this.inventoriesAdminService.createOneItem(params);
  }

  @ApiOperation({ summary: 'Update one inventory item' })
  @TransformResponse(InventoryItemCreatorResponse)
  @Patch('/by-id/:itemId')
  public async updateOneItemById(
    @Param() params: InventoryItemCommonParams,
    @Body() body: UpdateInventoryItemCreatorBody,
  ): Promise<InventoryItemCreatorResponse> {
    return await this.inventoriesAdminService.updateOneItem(params.itemId, body);
  }
}
