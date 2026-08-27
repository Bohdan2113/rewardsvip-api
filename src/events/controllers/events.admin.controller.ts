import { Body, Controller, Delete, Param, Patch, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/enums';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { ImageFilePipe } from '../../../libs/common/src/shared/pipes/image-file.pipe';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateEventAdminBody } from '../dto/requests/body/create-event.admin.body';
import { UpdateEventCreatorBody } from '../dto/requests/body/update-event.creator.body';
import { EventCommonParams } from '../dto/requests/params/event.common.params';
import { EventCreatorResponse } from '../dto/responses/event.creator.response';
import { EventsAdminService } from '../services/events.admin.service';

@ApiTags('Events [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.EVENTS_MANAGEMENT])
@Controller('/admin/events')
export class EventsAdminController {
  constructor(private readonly eventsAdminService: EventsAdminService) {}

  @ApiOperation({ summary: 'Create event' })
  @UseInterceptors(FileInterceptor('image'))
  @TransformResponse(EventCreatorResponse)
  @Post('/')
  public async createEvent(
    @Body() body: CreateEventAdminBody,
    @UploadedFile(ImageFilePipe(false)) image?: Express.Multer.File | null,
  ): Promise<EventCreatorResponse> {
    return await this.eventsAdminService.createEvent(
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
    @UploadedFile(ImageFilePipe(false)) image?: Express.Multer.File | null,
  ): Promise<EventCreatorResponse> {
    return await this.eventsAdminService.updateEvent(
      params.eventId,
      Object.assign<typeof body, Pick<typeof body, 'image'>>(body, { image: image ?? body.image }),
    );
  }

  @ApiOperation({ summary: 'Delete event' })
  @TransformResponse(EventCreatorResponse)
  @Delete('/:eventId')
  public async deleteEvent(@Param() params: EventCommonParams): Promise<EventCreatorResponse> {
    return await this.eventsAdminService.deleteEvent(params.eventId);
  }
}
