import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Delete, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { UpdateRequestAdminBody } from '../dto/requests/body/update-request.user.body';
import { ContactIdCommonParams } from '../dto/requests/params/contact.common.params';
import { FindContactsAdminQuery } from '../dto/requests/query/find-contacts.admin.query';
import { WaitlistAdminResponse } from '../dto/responses/waitlist.admin.response';
import { WaitlistAdminService } from '../services/waitlist.admin.service';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';

@ApiTags('Waitlist [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.USERS_MANAGEMENT])
@Controller('/admin/waitlist')
export class WaitlistAdminController {
  constructor(private readonly waitlistAdminService: WaitlistAdminService) {}

  @ApiOperation({ summary: 'Find all requests' })
  @TransformResponse(PaginatedResponse(WaitlistAdminResponse))
  @Get('/all')
  public async findAllRequests(
    @Query() query: FindContactsAdminQuery,
  ): Promise<PaginatedResponseShape<WaitlistAdminResponse>> {
    return await this.waitlistAdminService.findAllRequests(query);
  }

  @ApiOperation({ summary: 'Delete request' })
  @TransformResponse(WaitlistAdminResponse)
  @Get('/one/:contactId')
  public async findRequest(@Param() params: ContactIdCommonParams): Promise<WaitlistAdminResponse> {
    return await this.waitlistAdminService.findRequest(params.contactId);
  }

  @ApiOperation({ summary: 'Update request' })
  @TransformResponse(WaitlistAdminResponse)
  @Patch('/:contactId')
  public async updateRequest(
    @Param() params: ContactIdCommonParams,
    @Body() body: UpdateRequestAdminBody,
  ): Promise<WaitlistAdminResponse> {
    return await this.waitlistAdminService.updateRequest(params.contactId, body);
  }

  @ApiOperation({ summary: 'Delete request' })
  @TransformResponse(WaitlistAdminResponse)
  @Delete('/:contactId')
  public async deleteRequest(@Param() params: ContactIdCommonParams): Promise<WaitlistAdminResponse> {
    return await this.waitlistAdminService.deleteRequest(params.contactId);
  }
}
