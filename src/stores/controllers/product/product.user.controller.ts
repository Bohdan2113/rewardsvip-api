import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { FindProductParam } from 'src/stores/dto/product/requests/param/find-product.user.param';
import { ProductFavoriteUserParam } from 'src/stores/dto/product/requests/param/product-favorite.user.param';
import { FindStoreProductsUserQuery } from 'src/stores/dto/product/requests/query/find-products.user.query';
import { ClearFavoritesUserResponse } from 'src/stores/dto/product/responses/clear-favorites.user.response';
import { StoreProductWithFavoriteUserResponse } from 'src/stores/dto/product/responses/find-products-with-favorite.user.response';
import { ToggleFavoriteResponse } from 'src/stores/dto/product/responses/toggle-favorite.response';
import { ProductsUserService } from 'src/stores/services/product/product.user.service';
import { UserRole } from '../../../../libs/common/src/prisma/.generated/client';
import { AllowedRoles } from '../../../../libs/common/src/shared/decorators/roles.decorator';
import { AuthGuard } from '../../../auth/guards/auth.guard';
import { BuyProductsUserBody } from '../../dto/product/requests/body/buy-products.user.body';

@ApiTags('Store Products [AS USER]')
@Controller('/user/product-manage')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.USER])
export class ProductUsersController {
  constructor(private readonly productsUserService: ProductsUserService) {}

  @ApiOperation({ summary: 'Find all creator market products' })
  @TransformResponse(PaginatedResponse(StoreProductWithFavoriteUserResponse))
  @Get('/all')
  public async findCreatorAllProduct(
    @User() user: Express.User,
    @Query() query: FindStoreProductsUserQuery,
  ): Promise<PaginatedResponseShape<StoreProductWithFavoriteUserResponse>> {
    return this.productsUserService.findAllProductsForUser(user.id, query);
  }

  @ApiOperation({ summary: 'Find one creator market product' })
  @TransformResponse(StoreProductWithFavoriteUserResponse)
  @Get('/one/:storeSlug/:productSlug')
  public async findOneProduct(
    @User() user: Express.User,
    @Param() params: FindProductParam,
  ): Promise<StoreProductWithFavoriteUserResponse> {
    return this.productsUserService.findOneProductForUser(user.id, params);
  }

  @ApiOperation({ summary: 'Buy market products' })
  @Post('/buy')
  public async buyProducts(@User() user: Express.User, @Body() body: BuyProductsUserBody): Promise<void> {
    return this.productsUserService.buyProducts(user.id, body);
  }

  @ApiOperation({ summary: 'Toggle product favorite status' })
  @TransformResponse(ToggleFavoriteResponse)
  @Post('/favorite/:productId')
  public async toggleFavorite(
    @User() user: Express.User,
    @Param() params: ProductFavoriteUserParam,
  ): Promise<ToggleFavoriteResponse> {
    return this.productsUserService.toggleFavorite(user.id, params.productId);
  }

  @ApiOperation({ summary: 'Clear all favorite products' })
  @TransformResponse(ClearFavoritesUserResponse)
  @Delete('/favorites')
  public async clearAllFavorites(@User() user: Express.User): Promise<ClearFavoritesUserResponse> {
    const cleared = await this.productsUserService.clearAllFavorites(user.id);
    return { cleared };
  }
}
