import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { EventCommonParams } from '../dto/requests/params/event.common.params';
import { FindEventsPublicQuery } from '../dto/requests/query/find-events.user.query';
import { EventPublicResponse } from '../dto/responses/event.public.response';
import { EventsPublicService } from '../services/events.public.service';

@SkipAuth()
@ApiTags('Events [AS PUBLIC]')
@Controller('/public/events')
export class EventsPublicController {
  constructor(private readonly eventsPublicService: EventsPublicService) {}

  @ApiOperation({ summary: 'Find all events' })
  @TransformResponse(PaginatedResponse(EventPublicResponse))
  @Get('/')
  public async findAllEvents(
    @Query() query: FindEventsPublicQuery,
  ): Promise<PaginatedResponseShape<EventPublicResponse>> {
    return await this.eventsPublicService.findAllEvents(query);
  }

  @ApiOperation({ summary: 'Find one event by ID' })
  @TransformResponse(EventPublicResponse)
  @Get('/:eventId')
  public async findOneEventById(@Param() params: EventCommonParams): Promise<EventPublicResponse> {
    return await this.eventsPublicService.findOneEventById(params.eventId);
  }
}
