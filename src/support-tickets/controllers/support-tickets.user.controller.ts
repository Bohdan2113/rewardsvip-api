import { Body, Controller, Get, Param, Post, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../libs/common/src/shared/decorators/roles.decorator';
import { TransformResponse } from '../../../libs/common/src/shared/decorators/transform-response.decorator';
import { User } from '../../../libs/common/src/shared/decorators/user.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { ImageFilePipe } from '../../../libs/common/src/shared/pipes/image-file.pipe';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { CreateSupportTicketMessageCommonBody } from '../dto/requests/body/create-support-ticket-message.common.body';
import { CreateSupportTicketUserBody } from '../dto/requests/body/create-support-ticket.user.body';
import { SupportTicketCommonParams } from '../dto/requests/params/support-ticket.common.param';
import { FindSupportTicketsMessagesUserQuery } from '../dto/requests/query/find-support-tickets-message.user.query';
import { FindSupportTicketsUserQuery } from '../dto/requests/query/find-support-tickets.user.query';
import { SupportTicketMessageUserResponse } from '../dto/responses/support-ticket-message.user.response';
import { SupportTicketUserResponse } from '../dto/responses/support-ticket.user.response';
import { SupportTicketsUserService } from '../services/support-tickets.user.service';

@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@ApiTags('Support Tickets [AS USER]')
@Controller('/user/support-tickets')
export class SupportTicketsUserController {
  constructor(private readonly supportTicketsUserService: SupportTicketsUserService) {}

  @ApiOperation({ summary: 'Find support tickets' })
  @TransformResponse(PaginatedResponse(SupportTicketUserResponse))
  @Get('/all')
  public async findTickets(
    @User() user: Express.User,
    @Query() query: FindSupportTicketsUserQuery,
  ): Promise<PaginatedResponseShape<SupportTicketUserResponse>> {
    return await this.supportTicketsUserService.findTickets(user.id, query);
  }

  @ApiOperation({ summary: 'Find support ticket by ID' })
  @TransformResponse(SupportTicketUserResponse)
  @Get('/one/:supportTicketId')
  public async findTicket(
    @User() user: Express.User,
    @Param() params: SupportTicketCommonParams,
  ): Promise<SupportTicketUserResponse> {
    return await this.supportTicketsUserService.findTicket(user.id, params.supportTicketId);
  }

  @ApiOperation({ summary: 'Create support ticket' })
  @TransformResponse(SupportTicketUserResponse)
  @Post('/one')
  public async createTicket(
    @User() user: Express.User,
    @Body() body: CreateSupportTicketUserBody,
  ): Promise<SupportTicketUserResponse> {
    return await this.supportTicketsUserService.createTicket(user.id, body);
  }

  @ApiOperation({ summary: 'Find support tickets messages' })
  @TransformResponse(SupportTicketMessageUserResponse, true)
  @Get('/one/:supportTicketId/messages')
  public async findTicketMessages(
    @User() user: Express.User,
    @Param() params: SupportTicketCommonParams,
    @Query() query: FindSupportTicketsMessagesUserQuery,
  ): Promise<SupportTicketMessageUserResponse[]> {
    return await this.supportTicketsUserService.findTicketMessages(user.id, params.supportTicketId, query);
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
    return await this.supportTicketsUserService.createTicketMessage(
      user.id,
      params.supportTicketId,
      Object.assign<typeof body, Pick<typeof body, 'image'>>(body, { image: image ?? body.image }),
    );
  }
}
