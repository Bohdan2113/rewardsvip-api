import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateOrderUserBody } from '../dto/requests/body/create-order.user.body';
import { OrderCommonParams } from '../dto/requests/params/order.common.params';
import { FindOrdersUserQuery } from '../dto/requests/query/find-orders.user.query';
import { OrderUserResponse } from '../dto/responses/order.user.response';
import { OrdersUserService } from '../services/orders.user.service';

@ApiTags('Orders [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/orders')
export class OrdersUserController {
  constructor(private readonly ordersUserService: OrdersUserService) {}

  @ApiOperation({ summary: 'Find all orders' })
  @TransformResponse(PaginatedResponse(OrderUserResponse))
  @Get('/all')
  public async findAllOrders(
    @Query() query: FindOrdersUserQuery,
    @User() user: Express.User,
  ): Promise<PaginatedResponseShape<OrderUserResponse>> {
    return await this.ordersUserService.findAllOrders(user.id, query);
  }

  @ApiOperation({ summary: 'Find one order by ID' })
  @TransformResponse(OrderUserResponse)
  @Get('/by-id/:orderId')
  public async findOneOrderById(
    @Param() params: OrderCommonParams,
    @User() user: Express.User,
  ): Promise<OrderUserResponse> {
    return await this.ordersUserService.findOneOrderById(user.id, params.orderId);
  }

  @ApiOperation({ summary: 'Create order' })
  @TransformResponse(OrderUserResponse)
  @Post('/')
  public async createOrder(@Body() body: CreateOrderUserBody, @User() user: Express.User): Promise<OrderUserResponse> {
    return await this.ordersUserService.createOrder(user.id, body);
  }
}
