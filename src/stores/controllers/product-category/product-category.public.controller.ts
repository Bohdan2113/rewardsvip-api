import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { FindCategoryParam } from 'src/stores/dto/product-category/requests/param/find-category.public.param';
import { StoreCategoryProductCountPublicResponse } from 'src/stores/dto/product-category/responses/find-category-product-count.public.response';
import { ProductCategoryPublicService } from 'src/stores/services/product-category/product-category.public.service';

@SkipAuth()
@ApiTags('Store Products Category [AS PUBLIC]')
@Controller('/public/product-category')
export class ProductCategoryPublicController {
  constructor(private readonly productCategoryPublicService: ProductCategoryPublicService) {}

  @ApiOperation({ summary: 'Find all general store category' })
  @TransformResponse(PaginatedResponse(StoreCategoryProductCountPublicResponse))
  @Get('/all')
  public async findCreatorAllProduct(
    @Query() query: PaginatedQuery,
  ): Promise<PaginatedResponseShape<StoreCategoryProductCountPublicResponse>> {
    return this.productCategoryPublicService.findAllGeneraStoreCategories(query);
  }

  @ApiOperation({ summary: 'Find all creator store category' })
  @TransformResponse(PaginatedResponse(StoreCategoryProductCountPublicResponse))
  @Get('/all/:storeSlug')
  public async findOneProduct(
    @Param() params: FindCategoryParam,
    @Query() query: PaginatedQuery,
  ): Promise<PaginatedResponseShape<StoreCategoryProductCountPublicResponse>> {
    return this.productCategoryPublicService.findAllStoreCategories(params.storeSlug, query);
  }
}
