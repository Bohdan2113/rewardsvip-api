import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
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
import { EventCommonParams } from '../dto/requests/params/event.common.params';
import { FindEventsPublicQuery } from '../dto/requests/query/find-events.user.query';
import { EventPublicResponse } from '../dto/responses/event.public.response';
import { EventsUserService } from '../services/events.user.service';

@ApiTags('Events [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/events')
export class EventsUserController {
  constructor(private readonly eventsUserService: EventsUserService) {}

  @ApiOperation({ summary: 'Find all events' })
  @TransformResponse(PaginatedResponse(EventPublicResponse))
  @Get('/')
  public async findAllEvents(
    @Query() query: FindEventsPublicQuery,
    @User() user: Express.User,
  ): Promise<PaginatedResponseShape<EventPublicResponse>> {
    return await this.eventsUserService.findAllEvents(user.id, query);
  }

  @ApiOperation({ summary: 'Find one event by ID' })
  @TransformResponse(EventPublicResponse)
  @Get('/:eventId')
  public async findOneEventById(
    @Param() params: EventCommonParams,
    @User() user: Express.User,
  ): Promise<EventPublicResponse> {
    return await this.eventsUserService.findOneEventById(params.eventId);
  }
}
