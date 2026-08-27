import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FindStoreCreatorIdParam } from 'src/stores/dto/store-manage/requests/param/find-store-ownerId.user.param';
import { FindStoreSlugDto } from 'src/stores/dto/store-manage/requests/param/find-store.user.param';
import { FindStoresUserQuery } from 'src/stores/dto/store-manage/requests/query/find-stores.user.query';
import { StoreUsersResponse } from 'src/stores/dto/store-manage/responses/find-store.user.response';
import { StoreUserService } from 'src/stores/services/store-manage/store.user.service';
import { UserRole } from '../../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../../libs/common/src/shared/decorators/roles.decorator';
import { AuthGuard } from '../../../auth/guards/auth.guard';

@ApiTags('Store Manage [AS USER]')
@Controller('/user/store-manage')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
export class StoreUserController {
  constructor(private readonly storeUserService: StoreUserService) {}

  @ApiOperation({ summary: 'Find all stores for users' })
  @TransformResponse(PaginatedResponse(StoreUsersResponse))
  @Get('/all')
  public async findAllStores(@Query() query: FindStoresUserQuery): Promise<PaginatedResponseShape<StoreUsersResponse>> {
    return this.storeUserService.findAllUsersStores(query);
  }

  @ApiOperation({ summary: 'Find one store for user' })
  @TransformResponse(StoreUsersResponse)
  @Get('/one/:slug')
  public async findOneStore(@Param() param: FindStoreSlugDto): Promise<StoreUsersResponse> {
    return this.storeUserService.findOneUsersStore(param.slug);
  }

  @ApiOperation({ summary: 'Find one store for user by creator id' })
  @TransformResponse(StoreUsersResponse)
  @Get('/one-id/:creatorId')
  public async findOneStoreByCreator(@Param() param: FindStoreCreatorIdParam): Promise<StoreUsersResponse> {
    return this.storeUserService.findOneStoreById(param.creatorId);
  }
}
