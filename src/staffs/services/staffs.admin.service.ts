import { Injectable } from '@nestjs/common';
import { PaginatedResponseShape } from '../../../libs/common/src/shared/dto/response/paginated.response';
import { UserMinimalResponse } from '../../auth/dto/responses/user.minimal.response';
import { CreateStaffCreatorBody } from '../dto/requests/body/create-staff.creator.body';
import { UpdateStaffCreatorBody } from '../dto/requests/body/update-staff.creator.body';
import { FindPossibleStaffsCreatorQuery } from '../dto/requests/query/find-available-staffs.creator.query';
import { FindStaffsCreatorQuery } from '../dto/requests/query/find-staffs.creator.query';
import { StaffCreatorResponse } from '../dto/responses/staff.creator.response';
import { StaffsCreatorService } from './staffs.creator.service';

@Injectable()
export class StaffsAdminService {
  constructor(private readonly staffsCreatorService: StaffsCreatorService) {}

  public async findAllStaffs(
    creatorId: string,
    query: FindStaffsCreatorQuery,
  ): Promise<PaginatedResponseShape<StaffCreatorResponse>> {
    return await this.staffsCreatorService.findAllStaffs(creatorId, query);
  }

  public async findAllPossibleStaffs(
    creatorId: string,
    query: FindPossibleStaffsCreatorQuery,
  ): Promise<PaginatedResponseShape<UserMinimalResponse>> {
    return await this.staffsCreatorService.findAllPossibleStaffs(creatorId, query);
  }

  public async findOneStaff(creatorId: string, staffId: string): Promise<StaffCreatorResponse> {
    return await this.staffsCreatorService.findOneStaff(creatorId, staffId);
  }

  public async createOneStaff(creatorId: string, body: CreateStaffCreatorBody): Promise<StaffCreatorResponse> {
    return await this.staffsCreatorService.createOneStaff(creatorId, undefined, body);
  }

  public async updateOneStaff(
    creatorId: string,
    staffId: string,
    body: UpdateStaffCreatorBody,
  ): Promise<StaffCreatorResponse> {
    return await this.staffsCreatorService.updateOneStaff(creatorId, undefined, staffId, body);
  }

  public async deleteOneStaff(creatorId: string, staffId: string): Promise<StaffCreatorResponse> {
    return await this.staffsCreatorService.deleteOneStaff(creatorId, staffId);
  }
}
