import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { PatchOrderCreatorBody } from '../dto/requests/body/patch-order.creator.body';
import { OrderCommonParams } from '../dto/requests/params/order.common.params';
import { FindOrdersCreatorQuery } from '../dto/requests/query/find-orders.creator.query';
import { OrderCreatorResponse } from '../dto/responses/order.admin.response';
import { OrdersAdminService } from '../services/orders.admin.service';

@ApiTags('Orders [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.ORDERS_MANAGEMENT])
@Controller('/admin/orders')
export class OrdersAdminController {
  constructor(private readonly ordersAdminService: OrdersAdminService) {}

  @ApiOperation({ summary: 'Find all orders' })
  @TransformResponse(PaginatedResponse(OrderCreatorResponse))
  @Get('/all')
  public async findAllOrders(
    @Query() query: FindOrdersCreatorQuery,
  ): Promise<PaginatedResponseShape<OrderCreatorResponse>> {
    return await this.ordersAdminService.findAllOrders(query);
  }

  @ApiOperation({ summary: 'Find one order by ID' })
  @TransformResponse(OrderCreatorResponse)
  @Get('/by-id/:orderId')
  public async findOneOrderById(@Param() params: OrderCommonParams): Promise<OrderCreatorResponse> {
    return await this.ordersAdminService.findOneOrderById(params.orderId);
  }

  @ApiOperation({ summary: 'Patch one order by ID' })
  @TransformResponse(OrderCreatorResponse)
  @Patch('/by-id/:orderId')
  public async patchOneOrderById(
    @Param() params: OrderCommonParams,
    @Body() body: PatchOrderCreatorBody,
  ): Promise<OrderCreatorResponse> {
    return await this.ordersAdminService.patchOneOrderById(params.orderId, body);
  }
}
