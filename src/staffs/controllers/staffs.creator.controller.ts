import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { Staff } from '@app/common/shared/decorators/staff.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { AllowedStaffPermissions } from '../../../libs/common/src/shared/decorators/staff-permissions.decorator';
import {
  PaginatedResponse,
  PaginatedResponseShape,
} from '../../../libs/common/src/shared/dto/response/paginated.response';
import { UserMinimalResponse } from '../../auth/dto/responses/user.minimal.response';
import { CreateStaffCreatorBody } from '../dto/requests/body/create-staff.creator.body';
import { UpdateStaffCreatorBody } from '../dto/requests/body/update-staff.creator.body';
import { StaffCommonParams } from '../dto/requests/params/staff.common.params';
import { FindPossibleStaffsCreatorQuery } from '../dto/requests/query/find-available-staffs.creator.query';
import { FindStaffsCreatorQuery } from '../dto/requests/query/find-staffs.creator.query';
import { StaffCreatorResponse } from '../dto/responses/staff.creator.response';
import { StaffsCreatorService } from '../services/staffs.creator.service';

@ApiTags('Staffs [AS CREATOR]')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.STAFFS_MANAGEMENT])
@Controller('/creator/staffs')
export class StaffsCreatorController {
  constructor(private readonly staffsCreatorService: StaffsCreatorService) {}

  @ApiOperation({ summary: 'Find all staffs' })
  @TransformResponse(PaginatedResponse(StaffCreatorResponse))
  @Get('/all')
  public async findAllStaffs(
    @User() user: Express.User,
    @Query() query: FindStaffsCreatorQuery,
  ): Promise<PaginatedResponseShape<StaffCreatorResponse>> {
    return await this.staffsCreatorService.findAllStaffs(user.id, query);
  }

  @ApiOperation({ summary: 'Find all possible staffs' })
  @TransformResponse(PaginatedResponse(UserMinimalResponse))
  @Get('/all/possible')
  public async findAllPossibleStaffs(
    @User() user: Express.User,
    @Query() query: FindPossibleStaffsCreatorQuery,
  ): Promise<PaginatedResponseShape<UserMinimalResponse>> {
    return await this.staffsCreatorService.findAllPossibleStaffs(user.id, query);
  }

  @ApiOperation({ summary: 'Find one staff by ID' })
  @TransformResponse(StaffCreatorResponse)
  @Get('/one/:staffId')
  public async findOneStaff(
    @User() user: Express.User,
    @Param() params: StaffCommonParams,
  ): Promise<StaffCreatorResponse> {
    return await this.staffsCreatorService.findOneStaff(user.id, params.staffId);
  }

  @ApiOperation({ summary: 'Create one staff' })
  @TransformResponse(StaffCreatorResponse)
  @Post('/one')
  public async createOneStaff(
    @User() user: Express.User,
    @Staff() staff: Express.Staff | undefined,
    @Body() body: CreateStaffCreatorBody,
  ): Promise<StaffCreatorResponse> {
    return await this.staffsCreatorService.createOneStaff(user.id, staff, body);
  }

  @ApiOperation({ summary: 'Update one staff by ID' })
  @TransformResponse(StaffCreatorResponse)
  @Patch('/one/:staffId')
  public async updateOneStaff(
    @User() user: Express.User,
    @Staff() staff: Express.Staff | undefined,
    @Param() params: StaffCommonParams,
    @Body() body: UpdateStaffCreatorBody,
  ): Promise<StaffCreatorResponse> {
    return await this.staffsCreatorService.updateOneStaff(user.id, staff, params.staffId, body);
  }

  @ApiOperation({ summary: 'Delete one staff by ID' })
  @TransformResponse(StaffCreatorResponse)
  @Delete('/one/:staffId')
  public async deleteOneStaff(
    @User() user: Express.User,
    @Param() params: StaffCommonParams,
  ): Promise<StaffCreatorResponse> {
    return await this.staffsCreatorService.deleteOneStaff(user.id, params.staffId);
  }
}
