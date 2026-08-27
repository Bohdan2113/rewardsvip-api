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
import { AdminPermission, UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedAdminPermissions } from '../../../libs/common/src/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { ImageFilePipe } from '../../../libs/common/src/shared/pipes/image-file.pipe';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { BulkUpdateSupportTicketsAdminBody } from '../dto/requests/body/bulk-update-support-tickets.admin.body';
import { CreateSupportTicketMessageCommonBody } from '../dto/requests/body/create-support-ticket-message.common.body';
import { CreateSupportTicketAdminBody } from '../dto/requests/body/create-support-ticket.admin.body';
import { UpdateSupportTicketAdminBody } from '../dto/requests/body/update-support-ticket.admin.body';
import { SupportTicketCommonParams } from '../dto/requests/params/support-ticket.common.param';
import { FindSupportTicketsMessagesUserQuery } from '../dto/requests/query/find-support-tickets-message.user.query';
import { FindSupportTicketsMetadataCreatorQuery } from '../dto/requests/query/find-support-tickets-metadata.creator.query';
import { FindSupportTicketsCreatorQuery } from '../dto/requests/query/find-support-tickets.creator.query';
import { SupportTicketMessageUserResponse } from '../dto/responses/support-ticket-message.user.response';
import { SupportTicketMetadataCreatorResponse } from '../dto/responses/support-ticket-metadata.creator.response';
import { SupportTicketAdminResponse } from '../dto/responses/support-ticket.admin.response';
import { SupportTicketCreatorResponse } from '../dto/responses/support-ticket.creator.response';
import { SupportTicketsAdminService } from '../services/support-tickets.admin.service';

@ApiTags('Support Tickets [AS ADMIN]')
@Controller('/admin/support-tickets')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.TICKETS_MANAGEMENT])
export class SupportTicketsAdminController {
  constructor(private readonly supportTicketsAdminService: SupportTicketsAdminService) {}

  @ApiOperation({ summary: 'Find support tickets metadata' })
  @TransformResponse(SupportTicketMetadataCreatorResponse)
  @Get('/metadata')
  public async getSupportTicketsMetadata(
    @Query() query: FindSupportTicketsMetadataCreatorQuery,
  ): Promise<SupportTicketMetadataCreatorResponse> {
    return await this.supportTicketsAdminService.getSupportTicketsMetadata(query);
  }

  @ApiOperation({ summary: 'Find support tickets' })
  @TransformResponse(PaginatedResponse(SupportTicketAdminResponse))
  @Get('/all')
  public async findTickets(
    @Query() query: FindSupportTicketsCreatorQuery,
  ): Promise<PaginatedResponseShape<SupportTicketAdminResponse>> {
    return await this.supportTicketsAdminService.findTickets(query);
  }

  @ApiOperation({ summary: 'Find support ticket by ID' })
  @TransformResponse(SupportTicketCreatorResponse)
  @Get('/one/:supportTicketId')
  public async findTicket(@Param() params: SupportTicketCommonParams): Promise<SupportTicketCreatorResponse> {
    return await this.supportTicketsAdminService.findTicket(params.supportTicketId);
  }

  @ApiOperation({ summary: 'Create support ticket' })
  @TransformResponse(SupportTicketAdminResponse)
  @Post('/one')
  public async createTicket(@Body() body: CreateSupportTicketAdminBody): Promise<SupportTicketAdminResponse> {
    return await this.supportTicketsAdminService.createTicket(body);
  }

  @ApiOperation({ summary: 'Update support ticket by ID' })
  @TransformResponse(SupportTicketCreatorResponse)
  @Patch('/one/:supportTicketId')
  public async updateTicket(
    @Param() params: SupportTicketCommonParams,
    @Body() body: UpdateSupportTicketAdminBody,
  ): Promise<SupportTicketCreatorResponse> {
    return await this.supportTicketsAdminService.updateTicket(params.supportTicketId, body);
  }

  @ApiOperation({ summary: 'Multiple update support tickets (global scope)' })
  @TransformResponse(SupportTicketAdminResponse, true)
  @Patch('/multiple')
  public async bulkUpdateTickets(
    @Body() body: BulkUpdateSupportTicketsAdminBody,
  ): Promise<SupportTicketAdminResponse[]> {
    return await this.supportTicketsAdminService.multipleUpdateTickets(body);
  }

  @ApiOperation({ summary: 'Find support tickets messages' })
  @TransformResponse(SupportTicketMessageUserResponse, true)
  @Get('/one/:supportTicketId/messages')
  public async findTicketMessages(
    @Param() params: SupportTicketCommonParams,
    @Query() query: FindSupportTicketsMessagesUserQuery,
  ): Promise<SupportTicketMessageUserResponse[]> {
    return await this.supportTicketsAdminService.findTicketMessages(params.supportTicketId, query);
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
    return await this.supportTicketsAdminService.createTicketMessage(
      user.id,
      params.supportTicketId,
      Object.assign<typeof body, Pick<typeof body, 'image'>>(body, { image: image ?? body.image }),
    );
  }
}
