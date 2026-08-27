import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { Body, Controller, Param, Delete, Post, UseGuards, Patch, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { SupportTicketsCategoryAdminService } from '../services/support-tickets-category.admin.service';
import { CreateSupportTicketCategoryBody } from '../dto/requests/body/create-support-ticket-category.dto';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { SupportTicketCategoryIdParam } from '../dto/requests/params/support-ticket-category-param.dto';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { UpdateSupportTicketCategoryBody } from '../dto/requests/body/update-support-ticket-category.dto';
import { SupportTicketCategoryAdminResponse } from '../dto/responses/support-ticket-category.admin.response';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { FindCreatorCategoriesQuery } from '../dto/requests/query/find-categories.query.dto';

@ApiTags('Support Tickets Category [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.TICKETS_MANAGEMENT])
@Controller('/admin/support-tickets-category')
export class SupportTicketsCategoryAdminController {
  constructor(private readonly supportTicketsCategoryAdminService: SupportTicketsCategoryAdminService) {}

  @Post('/')
  @ApiOperation({ summary: 'Create ticket Category' })
  @TransformResponse(SupportTicketCategoryAdminResponse)
  public async createSupportTicketCategory(
    @Body() body: CreateSupportTicketCategoryBody,
  ): Promise<SupportTicketCategoryAdminResponse> {
    return this.supportTicketsCategoryAdminService.createSupportTicketCategory(body);
  }

  @Get('/all')
  @ApiOperation({ summary: 'Get admin ticket Categories' })
  @TransformResponse(PaginatedResponse(SupportTicketCategoryAdminResponse))
  public async getSupportTicketCategories(
    @Query() query: FindCreatorCategoriesQuery,
  ): Promise<PaginatedResponseShape<SupportTicketCategoryAdminResponse>> {
    return this.supportTicketsCategoryAdminService.getSupportTicketCategories(query);
  }

  @Get('/one/:categoryId')
  @ApiOperation({ summary: 'Get admin ticket Categories' })
  @TransformResponse(SupportTicketCategoryAdminResponse)
  public async getSupportTicketCategory(
    @Param() params: SupportTicketCategoryIdParam,
  ): Promise<SupportTicketCategoryAdminResponse> {
    return this.supportTicketsCategoryAdminService.getSupportTicketCategory(params.categoryId);
  }

  @Patch('/:categoryId')
  @ApiOperation({ summary: 'Update ticket Category' })
  @TransformResponse(SupportTicketCategoryAdminResponse)
  public async updateSupportTicketCategory(
    @Param() param: SupportTicketCategoryIdParam,
    @Body() body: UpdateSupportTicketCategoryBody,
  ): Promise<SupportTicketCategoryAdminResponse> {
    return this.supportTicketsCategoryAdminService.updateSupportTicketCategory(param.categoryId, body);
  }

  @Delete('/:categoryId')
  @ApiOperation({ summary: 'Delete ticket Category' })
  @TransformResponse(SupportTicketCategoryAdminResponse)
  public async deleteSupportTicketCategory(
    @Param() param: SupportTicketCategoryIdParam,
  ): Promise<SupportTicketCategoryAdminResponse> {
    return this.supportTicketsCategoryAdminService.deleteSupportTicketCategory(param.categoryId);
  }
}
