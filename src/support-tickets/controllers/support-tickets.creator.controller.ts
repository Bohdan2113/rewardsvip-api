import {
  Body,
  Controller,
  Get,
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
import { StaffPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { ImageFilePipe } from '../../../libs/common/src/shared/pipes/image-file.pipe';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateSupportTicketMessageCommonBody } from '../dto/requests/body/create-support-ticket-message.common.body';
import { CreateSupportTicketCreatorBody } from '../dto/requests/body/create-support-ticket.creator.body';
import { UpdateSupportTicketCreatorBody } from '../dto/requests/body/update-support-ticket.creator.body';
import { SupportTicketCommonParams } from '../dto/requests/params/support-ticket.common.param';
import { FindSupportTicketsMessagesUserQuery } from '../dto/requests/query/find-support-tickets-message.user.query';
import { FindSupportTicketsMetadataCreatorQuery } from '../dto/requests/query/find-support-tickets-metadata.creator.query';
import { FindSupportTicketsCreatorQuery } from '../dto/requests/query/find-support-tickets.creator.query';
import { SupportTicketMessageUserResponse } from '../dto/responses/support-ticket-message.user.response';
import { SupportTicketMetadataCreatorResponse } from '../dto/responses/support-ticket-metadata.creator.response';
import { SupportTicketCreatorResponse } from '../dto/responses/support-ticket.creator.response';
import { SupportTicketsCreatorService } from '../services/support-tickets.creator.service';

@ApiTags('Support Tickets [AS CREATOR]')
@Controller('/creator/support-tickets')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.TICKETS_MANAGEMENT])
export class SupportTicketsCreatorController {
  constructor(private readonly supportTicketsCreatorService: SupportTicketsCreatorService) {}

  @ApiOperation({ summary: 'Find support tickets metadata' })
  @TransformResponse(SupportTicketMetadataCreatorResponse)
  @Get('/metadata')
  public async getSupportTicketsMetadata(
    @User() user: Express.User,
    @Query() query: FindSupportTicketsMetadataCreatorQuery,
  ): Promise<SupportTicketMetadataCreatorResponse> {
    return await this.supportTicketsCreatorService.getSupportTicketsMetadata(user.id, query);
  }

  @ApiOperation({ summary: 'Find support tickets' })
  @TransformResponse(PaginatedResponse(SupportTicketCreatorResponse))
  @Get('/all')
  public async findTickets(
    @User() user: Express.User,
    @Query() query: FindSupportTicketsCreatorQuery,
  ): Promise<PaginatedResponseShape<SupportTicketCreatorResponse>> {
    return await this.supportTicketsCreatorService.findTickets(user.id, query);
  }

  @ApiOperation({ summary: 'Create support ticket' })
  @TransformResponse(SupportTicketCreatorResponse)
  @Post('/one')
  public async createTicket(
    @User() user: Express.User,
    @Body() body: CreateSupportTicketCreatorBody,
  ): Promise<SupportTicketCreatorResponse> {
    return await this.supportTicketsCreatorService.createTicket(user.id, body);
  }

  @ApiOperation({ summary: 'Find support ticket by ID' })
  @TransformResponse(SupportTicketCreatorResponse)
  @Get('/one/:supportTicketId')
  public async findTicket(
    @User() user: Express.User,
    @Param() params: SupportTicketCommonParams,
  ): Promise<SupportTicketCreatorResponse> {
    return await this.supportTicketsCreatorService.findTicket(user.id, params.supportTicketId);
  }

  @ApiOperation({ summary: 'Update support ticket by ID' })
  @TransformResponse(SupportTicketCreatorResponse)
  @Patch('/one/:supportTicketId')
  public async updateTicket(
    @User() user: Express.User,
    @Param() params: SupportTicketCommonParams,
    @Body() body: UpdateSupportTicketCreatorBody,
  ): Promise<SupportTicketCreatorResponse> {
    return await this.supportTicketsCreatorService.updateTicket(user.id, params.supportTicketId, body);
  }

  @ApiOperation({ summary: 'Find support tickets messages' })
  @TransformResponse(SupportTicketMessageUserResponse, true)
  @Get('/one/:supportTicketId/messages')
  public async findTicketMessages(
    @User() user: Express.User,
    @Param() params: SupportTicketCommonParams,
    @Query() query: FindSupportTicketsMessagesUserQuery,
  ): Promise<SupportTicketMessageUserResponse[]> {
    return await this.supportTicketsCreatorService.findTicketMessages(user.id, params.supportTicketId, query);
  }

  @ApiOperation({ summary: 'Create support tickets message' })
  @TransformResponse(SupportTicketMessageUserResponse)
  @UseInterceptors(FileInterceptor('image'))
  @Post('/one/:supportTicketId/messages')
  public async createTicketMessage(
    @User() user: Express.User,
    @Param() params: SupportTicketCommonParams,
    @Body() body: CreateSupportTicketMessageCommonBody,
    @UploadedFile(ImageFilePipe(false)) image?: Express.Multer.File,
  ): Promise<SupportTicketMessageUserResponse> {
    return await this.supportTicketsCreatorService.createTicketMessage(
      user.id,
      params.supportTicketId,
      Object.assign<typeof body, Pick<typeof body, 'image'>>(body, { image: image ?? body.image }),
    );
  }
}
