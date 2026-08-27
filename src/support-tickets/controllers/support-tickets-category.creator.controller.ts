import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { SupportTicketsCategoryCreatorService } from '../services/support-tickets-category.creator.service';
import { CreateSupportTicketCategoryBody } from '../dto/requests/body/create-support-ticket-category.dto';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { SupportTicketCategoryIdParam } from '../dto/requests/params/support-ticket-category-param.dto';
import { AllowedStaffPermissions } from '@app/common/shared/decorators/staff-permissions.decorator';
import { UpdateSupportTicketCategoryBody } from '../dto/requests/body/update-support-ticket-category.dto';
import { SupportTicketCategoryCreatorResponse } from '../dto/responses/support-ticket-category.creator.response';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { FindCreatorCategoriesQuery } from '../dto/requests/query/find-categories.query.dto';

@ApiTags('Support Tickets Category [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.TICKETS_MANAGEMENT])
@Controller('/creator/support-tickets-category')
export class SupportTicketsCategoryCreatorController {
  constructor(private readonly supportTicketsCategoryCreatorService: SupportTicketsCategoryCreatorService) {}

  @Post('/')
  @ApiOperation({ summary: 'Create ticket Category' })
  @TransformResponse(SupportTicketCategoryCreatorResponse)
  public async createSupportTicketCategory(
    @Body() body: CreateSupportTicketCategoryBody,
    @User() user: Express.User,
  ): Promise<SupportTicketCategoryCreatorResponse> {
    return this.supportTicketsCategoryCreatorService.createSupportTicketCategory(user, body);
  }

  @Get('/all')
  @ApiOperation({ summary: 'Get creator ticket Categories' })
  @TransformResponse(PaginatedResponse(SupportTicketCategoryCreatorResponse))
  public async getSupportTicketCategories(
    @User() user: Express.User,
    @Query() query: FindCreatorCategoriesQuery,
  ): Promise<PaginatedResponseShape<SupportTicketCategoryCreatorResponse>> {
    return this.supportTicketsCategoryCreatorService.getSupportTicketCategories(user, query);
  }

  @Get('/one/:categoryId')
  @ApiOperation({ summary: 'Get creator ticket Categories' })
  @TransformResponse(SupportTicketCategoryCreatorResponse)
  public async getSupportTicketCategory(
    @Param() params: SupportTicketCategoryIdParam,
    @User() user: Express.User,
  ): Promise<SupportTicketCategoryCreatorResponse> {
    return this.supportTicketsCategoryCreatorService.getSupportTicketCategory(params.categoryId, user);
  }

  @Patch('/:categoryId')
  @ApiOperation({ summary: 'Update ticket Category' })
  @TransformResponse(SupportTicketCategoryCreatorResponse)
  public async updateSupportTicketCategory(
    @Param() param: SupportTicketCategoryIdParam,
    @Body() body: UpdateSupportTicketCategoryBody,
    @User() user: Express.User,
  ): Promise<SupportTicketCategoryCreatorResponse> {
    return this.supportTicketsCategoryCreatorService.updateSupportTicketCategory(param.categoryId, body, user);
  }

  @Delete('/:categoryId')
  @ApiOperation({ summary: 'Create ticket Category' })
  @TransformResponse(SupportTicketCategoryCreatorResponse)
  public async deleteSupportTicketCategory(
    @Param() param: SupportTicketCategoryIdParam,
    @User() user: Express.User,
  ): Promise<SupportTicketCategoryCreatorResponse> {
    return this.supportTicketsCategoryCreatorService.deleteSupportTicketCategory(param.categoryId, user);
  }
}
