import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { minutes, Throttle } from '@nestjs/throttler';
import csv from 'csv/sync';
import { StaffPermission } from '../../../libs/common/src/prisma/.generated/client';
import { UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import { PaginatedQuery } from '../../../libs/common/src/shared/dto/requests/query/paginated.query';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { CsvStringifyOptions } from '../../../libs/common/src/shared/options/csv-stringify.options';
import { ImageFilePipe } from '../../../libs/common/src/shared/pipes/image-file.pipe';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateEventCreatorBody } from '../dto/requests/body/create-event.creator.body';
import { UpdateEventCreatorBody } from '../dto/requests/body/update-event.creator.body';
import { EventCommonParams } from '../dto/requests/params/event.common.params';
import { FindEventsCreatorQuery } from '../dto/requests/query/find-events.creator.query';
import { EventCreatorResponse } from '../dto/responses/event.creator.response';
import { EventsCreatorService } from '../services/events.creator.service';

@ApiTags('Events [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.EVENTS_MANAGEMENT])
@Controller('/creator/events')
export class EventsCreatorController {
  constructor(private readonly eventsCreatorService: EventsCreatorService) {}

  @ApiOperation({ summary: 'Find all events' })
  @TransformResponse(PaginatedResponse(EventCreatorResponse))
  @Get('/')
  public async findAllEvents(
    @Query() query: FindEventsCreatorQuery,
    @User() user: Express.User,
  ): Promise<PaginatedResponseShape<EventCreatorResponse>> {
    return await this.eventsCreatorService.findAllEvents(user.id, query);
  }

  @ApiOperation({ summary: 'Find one event by ID' })
  @TransformResponse(EventCreatorResponse)
  @Get('/:eventId')
  public async findOneEventById(
    @Param() params: EventCommonParams,
    @User() user: Express.User,
  ): Promise<EventCreatorResponse> {
    return await this.eventsCreatorService.findOneEventById(user.id, params.eventId);
  }

  @ApiOperation({ summary: 'Export all events as CSV file' })
  @Throttle({ default: { limit: 1, ttl: minutes(1) } })
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="attachment.csv"')
  @Get('/export/csv')
  public async exportAllEventsAsCsv(
    @Query() query: FindEventsCreatorQuery,
    @User() user: Express.User,
  ): Promise<string> {
    const response = await this.eventsCreatorService.findAllEvents(
      user.id,
      Object.assign<typeof query, PaginatedQuery>(query, new PaginatedQuery(1, 10_000_000)),
    );

    const data = response.data.map((record) => ({
      id: record.id,
      type: record.type,
      title: record.title,
      description: record.description,
      platform: record.platform,
      starting_at: record.startingAt,
      ending_at: record.endingAt,
    }));

    return csv.stringify(data, CsvStringifyOptions);
  }

  @ApiOperation({ summary: 'Create event' })
  @UseInterceptors(FileInterceptor('image'))
  @TransformResponse(EventCreatorResponse)
  @Post('/')
  public async createEvent(
    @Body() body: CreateEventCreatorBody,
    @User() user: Express.User,
    @UploadedFile(ImageFilePipe(false)) image?: Express.Multer.File | null,
  ): Promise<EventCreatorResponse> {
    return await this.eventsCreatorService.createEvent(
      user.id,
      Object.assign<typeof body, Pick<typeof body, 'image'>>(body, { image: image ?? body.image }),
    );
  }

  @ApiOperation({ summary: 'Update event' })
  @UseInterceptors(FileInterceptor('image'))
  @TransformResponse(EventCreatorResponse)
  @Patch('/:eventId')
  public async updateEvent(
    @Param() params: EventCommonParams,
    @Body() body: UpdateEventCreatorBody,
    @User() user: Express.User,
    @UploadedFile(ImageFilePipe(false)) image?: Express.Multer.File | null,
  ): Promise<EventCreatorResponse> {
    return await this.eventsCreatorService.updateEvent(
      user.id,
      params.eventId,
      Object.assign<typeof body, Pick<typeof body, 'image'>>(body, { image: image ?? body.image }),
    );
  }

  @ApiOperation({ summary: 'Delete event' })
  @TransformResponse(EventCreatorResponse)
  @Delete('/:eventId')
  public async deleteEvent(
    @Param() params: EventCommonParams,
    @User() user: Express.User,
  ): Promise<EventCreatorResponse> {
    return await this.eventsCreatorService.deleteEvent(user.id, params.eventId);
  }
}
