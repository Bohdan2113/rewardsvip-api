import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { ProductCategoryAdminService } from 'src/stores/services/product-category/product-category.admin.service';
import { CreateCategoryBody } from 'src/stores/dto/product-category/requests/body/create-category.body';
import { UpdateCategoryBody } from 'src/stores/dto/product-category/requests/body/update-category.body';
import { FindCategoryIdDto } from 'src/stores/dto/product-category/requests/param/find-category.param';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { StoreCategoryAdminResponse } from 'src/stores/dto/product-category/responses/find-category.admin.response';
import { FindCategoryQuery } from 'src/stores/dto/product-category/requests/query/find-category.query';
import { CategoryProductCommonResponse } from 'src/stores/dto/product-category/responses/category-product.common.response';
import { FindCategoryProductsQuery } from 'src/stores/dto/product-category/requests/query/find-category-products.query';
import { StoreCategoryProductCountAdminResponse } from 'src/stores/dto/product-category/responses/find-category-product-count.admin.response';
import { AddProductsToCategoryBody } from 'src/stores/dto/product-category/requests/body/add-products-to-category.body';
import { StoreCategoryCreatorResponse } from 'src/stores/dto/product-category/responses/find-category.creator.response';

@ApiTags('Store Products Category [AS ADMIN]')
@Controller('/admin/product-category')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.STORES_MANAGEMENT])
export class ProductCategoryAdminController {
  constructor(private readonly productsCategoryService: ProductCategoryAdminService) {}

  @ApiOperation({ summary: 'Create Category' })
  @TransformResponse(StoreCategoryCreatorResponse)
  @Post('/one')
  public async addCategory(@Body() body: CreateCategoryBody): Promise<StoreCategoryCreatorResponse> {
    return await this.productsCategoryService.createCategory(body);
  }

  @ApiOperation({ summary: 'Add Products to Category' })
  @TransformResponse(CategoryProductCommonResponse)
  @Post('/:categoryId/add-products')
  public async addProductToCategory(
    @Param() param: FindCategoryIdDto,
    @Body() body: AddProductsToCategoryBody,
  ): Promise<CategoryProductCommonResponse[]> {
    return await this.productsCategoryService.addProductToCategory(param.categoryId, body);
  }

  @ApiOperation({ summary: 'Find all category' })
  @TransformResponse(PaginatedResponse(StoreCategoryProductCountAdminResponse))
  @Get('/all')
  public async findAllCategory(
    @Query() query: FindCategoryQuery,
  ): Promise<PaginatedResponseShape<StoreCategoryProductCountAdminResponse>> {
    return this.productsCategoryService.findAllCategory(query);
  }

  @ApiOperation({ summary: 'Find all category products' })
  @TransformResponse(PaginatedResponse(CategoryProductCommonResponse))
  @Get('/all/:categoryId/products')
  public async findAllProductsForCategory(
    @Param() param: FindCategoryIdDto,
    @Query() query: FindCategoryProductsQuery,
  ): Promise<PaginatedResponseShape<CategoryProductCommonResponse>> {
    return this.productsCategoryService.findAllProductsForCategory(param.categoryId, query);
  }

  @ApiOperation({ summary: 'Update a category' })
  @TransformResponse(StoreCategoryAdminResponse)
  @Patch('/one/:categoryId')
  public async updateCategory(
    @Param() params: FindCategoryIdDto,
    @Body() body: UpdateCategoryBody,
  ): Promise<StoreCategoryAdminResponse> {
    return this.productsCategoryService.updateCategory(params.categoryId, body);
  }

  @ApiOperation({ summary: 'Delete a category' })
  @TransformResponse(StoreCategoryAdminResponse)
  @Delete('/one/:categoryId')
  public async deleteCategory(@Param() params: FindCategoryIdDto): Promise<StoreCategoryAdminResponse> {
    return this.productsCategoryService.deleteCategory(params.categoryId);
  }
}
