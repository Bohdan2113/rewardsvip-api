import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { UserMinimalResponse } from '../../auth/dto/responses/user.minimal.response';
import { CreateStaffCreatorBody } from '../dto/requests/body/create-staff.creator.body';
import { UpdateStaffCreatorBody } from '../dto/requests/body/update-staff.creator.body';
import { FindPossibleStaffsCreatorQuery } from '../dto/requests/query/find-available-staffs.creator.query';
import { FindStaffsCreatorQuery } from '../dto/requests/query/find-staffs.creator.query';
import { StaffCreatorResponse } from '../dto/responses/staff.creator.response';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { StaffsAdminService } from '../services/staffs.admin.service';
import { CreatorIdStaffAdminParams } from '../dto/requests/params/creatorId.admin.params';
import { StaffAdminParams } from '../dto/requests/params/staff.admin.params';

@ApiTags('Staffs [AS ADMIN]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.CREATORS_MANAGEMENT])
@Controller('/admin/staffs')
export class StaffsAdminController {
  constructor(private readonly staffsAdminService: StaffsAdminService) {}

  @ApiOperation({ summary: 'Find all creator staffs' })
  @TransformResponse(PaginatedResponse(StaffCreatorResponse))
  @Get('/all/:creatorId')
  public async findAllStaffs(
    @Param() param: CreatorIdStaffAdminParams,
    @Query() query: FindStaffsCreatorQuery,
  ): Promise<PaginatedResponseShape<StaffCreatorResponse>> {
    return await this.staffsAdminService.findAllStaffs(param.creatorId, query);
  }

  @ApiOperation({ summary: 'Find all possible creator staffs' })
  @TransformResponse(PaginatedResponse(UserMinimalResponse))
  @Get('/all/possible/:creatorId')
  public async findAllPossibleStaffs(
    @Param() param: CreatorIdStaffAdminParams,
    @Query() query: FindPossibleStaffsCreatorQuery,
  ): Promise<PaginatedResponseShape<UserMinimalResponse>> {
    return await this.staffsAdminService.findAllPossibleStaffs(param.creatorId, query);
  }

  @ApiOperation({ summary: 'Find one creator staff by ID' })
  @TransformResponse(StaffCreatorResponse)
  @Get('/one/:creatorId/:staffId')
  public async findOneStaff(@Param() params: StaffAdminParams): Promise<StaffCreatorResponse> {
    return await this.staffsAdminService.findOneStaff(params.creatorId, params.staffId);
  }

  @ApiOperation({ summary: 'Create one creator staff' })
  @TransformResponse(StaffCreatorResponse)
  @Post('/one/:creatorId')
  public async createOneStaff(
    @Param() param: CreatorIdStaffAdminParams,
    @Body() body: CreateStaffCreatorBody,
  ): Promise<StaffCreatorResponse> {
    return await this.staffsAdminService.createOneStaff(param.creatorId, body);
  }

  @ApiOperation({ summary: 'Update one creator staff by ID' })
  @TransformResponse(StaffCreatorResponse)
  @Patch('/one/:creatorId/:staffId')
  public async updateOneStaff(
    @Param() params: StaffAdminParams,
    @Body() body: UpdateStaffCreatorBody,
  ): Promise<StaffCreatorResponse> {
    return await this.staffsAdminService.updateOneStaff(params.creatorId, params.staffId, body);
  }

  @ApiOperation({ summary: 'Delete one creator staff by ID' })
  @TransformResponse(StaffCreatorResponse)
  @Delete('/one/:creatorId/:staffId')
  public async deleteOneStaff(@Param() params: StaffAdminParams): Promise<StaffCreatorResponse> {
    return await this.staffsAdminService.deleteOneStaff(params.creatorId, params.staffId);
  }
}
