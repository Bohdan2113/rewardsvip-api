import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { StaffPermission, UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { PatchOrderCreatorBody } from '../dto/requests/body/patch-order.creator.body';
import { OrderCommonParams } from '../dto/requests/params/order.common.params';
import { FindOrdersCreatorQuery } from '../dto/requests/query/find-orders.creator.query';
import { OrderCreatorResponse } from '../dto/responses/order.admin.response';
import { OrdersCreatorService } from '../services/orders.creator.service';

@ApiTags('Orders [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.ORDERS_MANAGEMENT])
@Controller('/creator/orders')
export class OrdersCreatorController {
  constructor(private readonly ordersCreatorService: OrdersCreatorService) {}

  @ApiOperation({ summary: 'Find all orders' })
  @TransformResponse(PaginatedResponse(OrderCreatorResponse))
  @Get('/all')
  public async findAllOrders(
    @Query() query: FindOrdersCreatorQuery,
    @User() creator: Express.User,
  ): Promise<PaginatedResponseShape<OrderCreatorResponse>> {
    return await this.ordersCreatorService.findAllOrders(creator.id, query);
  }

  @ApiOperation({ summary: 'Find one order by ID' })
  @TransformResponse(OrderCreatorResponse)
  @Get('/by-id/:orderId')
  public async findOneOrderById(
    @Param() params: OrderCommonParams,
    @User() creator: Express.User,
  ): Promise<OrderCreatorResponse> {
    return await this.ordersCreatorService.findOneOrderById(creator.id, params.orderId);
  }

  @ApiOperation({ summary: 'Patch one order by ID' })
  @TransformResponse(OrderCreatorResponse)
  @Patch('/by-id/:orderId')
  public async patchOneOrderById(
    @Param() params: OrderCommonParams,
    @Body() body: PatchOrderCreatorBody,
    @User() creator: Express.User,
  ): Promise<OrderCreatorResponse> {
    return await this.ordersCreatorService.patchOneOrderById(creator.id, params.orderId, body);
  }
}
