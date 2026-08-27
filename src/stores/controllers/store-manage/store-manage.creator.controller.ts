import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '@app/common/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { UpdateStoreCreatorBody } from 'src/stores/dto/store-manage/requests/body/update-store.creator.body';
import { StoreCreatorResponse } from 'src/stores/dto/store-manage/responses/find-store.creator.response';
import { StoreCreatorService } from 'src/stores/services/store-manage/store.creator.service';

@ApiTags('Store Manage [AS CREATOR]')
@Controller('/creator/store-manage')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.STORES_MANAGEMENT])
export class StoreCreatorController {
  constructor(private readonly storeCreatorService: StoreCreatorService) {}

  @ApiOperation({ summary: 'Find creator store' })
  @TransformResponse(StoreCreatorResponse)
  @Get('/')
  public async findOneStore(@User() user: Express.User): Promise<StoreCreatorResponse> {
    return this.storeCreatorService.findCreatorStore(user.id);
  }

  @ApiOperation({ summary: 'Update one store' })
  @ApiConsumes('application/json')
  @TransformResponse(StoreCreatorResponse)
  @Patch('/')
  public async updateProduct(
    @User() user: Express.User,
    @Body() dto: UpdateStoreCreatorBody,
  ): Promise<StoreCreatorResponse> {
    return this.storeCreatorService.updateCreatorStore(user.id, dto);
  }
}
