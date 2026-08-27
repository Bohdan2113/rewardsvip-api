import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { SellInventoryItemsUserBody } from '../dto/requests/body/sell-inventory-items.user.body';
import { InventoryItemCommonParams } from '../dto/requests/params/inventory-item.common.params';
import { FindInventoryItemsUserQuery } from '../dto/requests/query/find-inventory-items.user.query';
import { InventoryItemUserResponse } from '../dto/responses/inventory-item.user.response';
import { InventoriesUserService } from '../services/inventories.user.service';

@ApiTags('Inventory [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/inventories')
export class InventoriesUserController {
  constructor(private readonly inventoriesUserService: InventoriesUserService) {}

  @ApiOperation({ summary: 'Find all inventory items' })
  @TransformResponse(PaginatedResponse(InventoryItemUserResponse))
  @Get('/all')
  public async findAllItems(
    @Query() query: FindInventoryItemsUserQuery,
    @User() user: Express.User,
  ): Promise<PaginatedResponseShape<InventoryItemUserResponse>> {
    return await this.inventoriesUserService.findAllItems(user.id, query);
  }

  @ApiOperation({ summary: 'Find one inventory item by ID' })
  @TransformResponse(InventoryItemUserResponse)
  @Get('/by-id/:itemId')
  public async findOneItemById(
    @Param() params: InventoryItemCommonParams,
    @User() user: Express.User,
  ): Promise<InventoryItemUserResponse> {
    return await this.inventoriesUserService.findOneItemById(user.id, params.itemId);
  }

  @ApiOperation({ summary: 'Sell inventory items into tokens' })
  @TransformResponse(InventoryItemUserResponse, true)
  @Post('/sell')
  public async sellItems(
    @Body() body: SellInventoryItemsUserBody,
    @User() user: Express.User,
  ): Promise<InventoryItemUserResponse[]> {
    return await this.inventoriesUserService.sellItems(user.id, body);
  }
}
