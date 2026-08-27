import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FindStoreCreatorIdParam } from 'src/stores/dto/store-manage/requests/param/find-store-ownerId.user.param';
import { FindStoreSlugDto } from 'src/stores/dto/store-manage/requests/param/find-store.user.param';
import { FindStoresUserQuery } from 'src/stores/dto/store-manage/requests/query/find-stores.user.query';
import { StoreUsersResponse } from 'src/stores/dto/store-manage/responses/find-store.user.response';
import { StorePublicService } from '../../services/store-manage/store.public.service';

@SkipAuth()
@ApiTags('Store Manage [AS PUBLIC]')
@Controller('/public/store-manage')
export class StorePublicController {
  constructor(private readonly storePublicService: StorePublicService) {}

  @ApiOperation({ summary: 'Find all stores for users' })
  @TransformResponse(PaginatedResponse(StoreUsersResponse))
  @Get('/all')
  public async findAllStores(@Query() query: FindStoresUserQuery): Promise<PaginatedResponseShape<StoreUsersResponse>> {
    return this.storePublicService.findAllUsersStores(query);
  }

  @ApiOperation({ summary: 'Find one store for user' })
  @TransformResponse(StoreUsersResponse)
  @Get('/one/:slug')
  public async findOneStore(@Param() param: FindStoreSlugDto): Promise<StoreUsersResponse> {
    return this.storePublicService.findOneUsersStore(param.slug);
  }

  @ApiOperation({ summary: 'Find one store for user by creator id' })
  @TransformResponse(StoreUsersResponse)
  @Get('/one-id/:creatorId')
  public async findOneStoreByCreator(@Param() param: FindStoreCreatorIdParam): Promise<StoreUsersResponse> {
    return this.storePublicService.findOneStoreById(param.creatorId);
  }
}
