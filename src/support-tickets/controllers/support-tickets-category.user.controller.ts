import { Controller, UseGuards, Get, Query, Param } from '@nestjs/common';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { UserRole } from '@app/common/prisma/.generated/enums';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SupportTicketsCategoryUserService } from '../services/support-tickets-category.user.service';
import { PaginatedResponse } from '@app/common/shared/dto/response/paginated.response';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { SupportTicketCategoryUserResponse } from '../dto/responses/support-ticket-category.user.response';
import { FindCreatorCategoriesQuery } from '../dto/requests/query/find-categories.query.dto';
import { CreatorIdParams } from 'src/challenges/dto/request/param/creator-id.param';

@ApiTags('Support Tickets Category [AS USER]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
@Controller('/user/support-tickets-category')
export class SupportTicketsCategoryUserController {
  constructor(private readonly supportTicketsCategoryUserService: SupportTicketsCategoryUserService) {}

  @Get('/global')
  @ApiOperation({ summary: 'Find global categories' })
  @TransformResponse(PaginatedResponse(SupportTicketCategoryUserResponse))
  public async findGlobalCategories(@Query() query: FindCreatorCategoriesQuery) {
    return this.supportTicketsCategoryUserService.findGlobalCategories(query);
  }

  @Get('/:creatorId')
  @ApiOperation({ summary: 'Find creator categories' })
  @TransformResponse(PaginatedResponse(SupportTicketCategoryUserResponse))
  public async findCreatorCategories(@Param() param: CreatorIdParams, @Query() query: FindCreatorCategoriesQuery) {
    return this.supportTicketsCategoryUserService.findCreatorCategories(param.creatorId, query);
  }
}
