import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Delete, Get, Param, Put, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { DeleteNotificationsUserBody } from '../dto/request/body/delete-notifications.user.body';
import { UnsubscribeNotificationsUserBody } from '../dto/request/body/unsubscribe-notifications.user.body';
import { NotificationCommonParams } from '../dto/request/params/notification.common.params';
import { FindNotificationsUserQuery } from '../dto/request/query/find-notifications.user.query';
import { NotificationUnsubscribeUserResponse } from '../dto/response/notification-unsubscribe.user.response';
import { NotificationUserResponse } from '../dto/response/notification.user.response';
import { NotificationsUserService } from '../services/notifications.user.service';

@ApiTags('Notifications [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/notifications')
export class NotificationsUserController {
  constructor(private readonly notificationUserService: NotificationsUserService) {}

  @ApiOperation({ summary: 'Find all notifications' })
  @TransformResponse(PaginatedResponse(NotificationUserResponse), undefined, {
    strategy: 'exposeAll',
    excludeExtraneousValues: false,
  })
  @Get('/all')
  public async findAllNotifications(
    @Query() query: FindNotificationsUserQuery,
    @User() user: Express.User,
  ): Promise<PaginatedResponseShape<NotificationUserResponse>> {
    return await this.notificationUserService.findAllNotifications(user.id, query);
  }

  @ApiOperation({ summary: 'Find one notification' })
  @TransformResponse(NotificationUserResponse)
  @Get('/one/:notificationId')
  public async findOneNotifications(
    @Param() params: NotificationCommonParams,
    @User() user: Express.User,
  ): Promise<NotificationUserResponse> {
    return await this.notificationUserService.findOneNotification(user.id, params.notificationId);
  }

  @ApiOperation({ summary: 'Delete all notifications' })
  @Delete('/all')
  public async deleteAllNotifications(@User() user: Express.User, @Body() body: DeleteNotificationsUserBody) {
    return await this.notificationUserService.deleteAllNotifications(user.id, body);
  }

  @ApiOperation({ summary: 'Get email unsubscribes notifications' })
  @TransformResponse(NotificationUnsubscribeUserResponse, true)
  @Get('/unsubscribes')
  public async getUnsubscribesNotifications(@User() user: Express.User) {
    return await this.notificationUserService.getUnsubscribeNotifications(user.id);
  }

  @ApiOperation({ summary: 'Set email unsubscribes notifications' })
  @TransformResponse(NotificationUnsubscribeUserResponse, true)
  @Put('/unsubscribes')
  public async putUnsubscribesNotifications(
    @User() user: Express.User,
    @Body() body: UnsubscribeNotificationsUserBody,
  ) {
    return await this.notificationUserService.putUnsubscribeNotifications(user.id, body);
  }
}
