import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAuth } from '@app/common/shared/decorators/skip-auth.decorator';
import { FindProductParam } from 'src/stores/dto/product/requests/param/find-product.user.param';
import { FindStoreProductsPublicQuery } from '../../dto/product/requests/query/find-products.public.query';
import { StoreProductPublicResponse } from '../../dto/product/responses/find-products.user.response';
import { ProductsPublicService } from '../../services/product/product.public.service';

@SkipAuth()
@ApiTags('Store Products [AS PUBLIC]')
@Controller('/public/product-manage')
export class ProductPublicController {
  constructor(private readonly productsPublicService: ProductsPublicService) {}

  @ApiOperation({ summary: 'Find all creator market products' })
  @TransformResponse(PaginatedResponse(StoreProductPublicResponse))
  @Get('/all')
  public async findCreatorAllProduct(
    @Query() query: FindStoreProductsPublicQuery,
  ): Promise<PaginatedResponseShape<StoreProductPublicResponse>> {
    return this.productsPublicService.findAllProducts(query);
  }

  @ApiOperation({ summary: 'Find one creator market product' })
  @TransformResponse(StoreProductPublicResponse)
  @Get('/one/:storeSlug/:productSlug')
  public async findOneProduct(@Param() params: FindProductParam): Promise<StoreProductPublicResponse> {
    return this.productsPublicService.findOneProduct(params);
  }
}
