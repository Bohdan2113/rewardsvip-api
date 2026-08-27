import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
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
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateInventoryItemCreatorParams } from '../dto/requests/params/create-inventory-item.creator.params';
import { UpdateInventoryItemCreatorBody } from '../dto/requests/body/update-inventory-item.creator.body';
import { InventoryItemCommonParams } from '../dto/requests/params/inventory-item.common.params';
import { FindInventoryItemsCreatorQuery } from '../dto/requests/query/find-inventory-items.creator.query';
import { InventoryItemCreatorResponse } from '../dto/responses/inventory-item.creator.response';
import { InventoriesCreatorService } from '../services/inventories.creator.service';

@ApiTags('Inventory [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.INVENTORIES_MANAGEMENT])
@Controller('/creator/inventories')
export class InventoriesCreatorController {
  constructor(private readonly inventoriesCreatorService: InventoriesCreatorService) {}

  @ApiOperation({ summary: 'Find all inventory items' })
  @TransformResponse(PaginatedResponse(InventoryItemCreatorResponse))
  @Get('/all')
  public async findAllItems(
    @Query() query: FindInventoryItemsCreatorQuery,
    @User() user: Express.User,
  ): Promise<PaginatedResponseShape<InventoryItemCreatorResponse>> {
    return await this.inventoriesCreatorService.findAllItems(user.id, query);
  }

  @ApiOperation({ summary: 'Find one inventory item by ID' })
  @TransformResponse(InventoryItemCreatorResponse)
  @Get('/by-id/:itemId')
  public async findOneItemById(
    @Param() params: InventoryItemCommonParams,
    @User() user: Express.User,
  ): Promise<InventoryItemCreatorResponse> {
    return await this.inventoriesCreatorService.findOneItemById(user.id, params.itemId);
  }

  @ApiOperation({ summary: 'Create one inventory item' })
  @TransformResponse(InventoryItemCreatorResponse)
  @Post('/')
  public async createOneItem(
    @Param() params: CreateInventoryItemCreatorParams,
    @User() user: Express.User,
  ): Promise<InventoryItemCreatorResponse> {
    return await this.inventoriesCreatorService.createOneItem(user.id, params);
  }

  @ApiOperation({ summary: 'Update one inventory item' })
  @TransformResponse(InventoryItemCreatorResponse)
  @Patch('/by-id/:itemId')
  public async updateOneItemById(
    @Param() params: InventoryItemCommonParams,
    @Body() body: UpdateInventoryItemCreatorBody,
    @User() user: Express.User,
  ): Promise<InventoryItemCreatorResponse> {
    return await this.inventoriesCreatorService.updateOneItem(user.id, params.itemId, body);
  }
}
