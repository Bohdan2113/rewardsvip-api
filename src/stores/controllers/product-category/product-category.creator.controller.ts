import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '@app/common/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { AddProductsToCategoryBody } from 'src/stores/dto/product-category/requests/body/add-products-to-category.body';
import { CreateCategoryBody } from 'src/stores/dto/product-category/requests/body/create-category.body';
import { UpdateCategoryBody } from 'src/stores/dto/product-category/requests/body/update-category.body';
import { FindCategoryIdDto } from 'src/stores/dto/product-category/requests/param/find-category.param';
import { FindCategoryProductsQuery } from 'src/stores/dto/product-category/requests/query/find-category-products.query';
import { FindCategoryQuery } from 'src/stores/dto/product-category/requests/query/find-category.query';
import { CategoryProductCommonResponse } from 'src/stores/dto/product-category/responses/category-product.common.response';
import { StoreCategoryProductCountCreatorResponse } from 'src/stores/dto/product-category/responses/find-category-product-count.creator.response';
import { StoreCategoryCreatorResponse } from 'src/stores/dto/product-category/responses/find-category.creator.response';
import { ProductCategoryCreatorService } from 'src/stores/services/product-category/product-category.creator.service';

@ApiTags('Store Products Category [AS CREATOR]')
@Controller('/creator/product-category')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.STORES_MANAGEMENT])
export class ProductCategoryCreatorController {
  constructor(private readonly productCategoryCreatorService: ProductCategoryCreatorService) {}

  @ApiOperation({ summary: 'Create Category' })
  @TransformResponse(StoreCategoryCreatorResponse)
  @Post('/one')
  public async addCategory(
    @User() user: Express.User,
    @Body() body: CreateCategoryBody,
  ): Promise<StoreCategoryCreatorResponse> {
    return await this.productCategoryCreatorService.createCategory(user, body);
  }

  @ApiOperation({ summary: 'Add Products to Category' })
  @TransformResponse(CategoryProductCommonResponse)
  @Post('/:categoryId/add-products')
  public async addProductToCategory(
    @User() user: Express.User,
    @Param() param: FindCategoryIdDto,
    @Body() body: AddProductsToCategoryBody,
  ): Promise<CategoryProductCommonResponse[]> {
    return await this.productCategoryCreatorService.addProductToCategory(param.categoryId, user, body);
  }

  @ApiOperation({ summary: 'Find all category' })
  @TransformResponse(PaginatedResponse(StoreCategoryProductCountCreatorResponse))
  @Get('/all')
  public async findAllCategory(
    @User() user: Express.User,
    @Query() query: FindCategoryQuery,
  ): Promise<PaginatedResponseShape<StoreCategoryProductCountCreatorResponse>> {
    return this.productCategoryCreatorService.findAllCategory(user, query);
  }

  @ApiOperation({ summary: 'Find all category products' })
  @TransformResponse(PaginatedResponse(CategoryProductCommonResponse))
  @Get('/all/:categoryId/products')
  public async findAllProductsForCategory(
    @User() user: Express.User,
    @Param() param: FindCategoryIdDto,
    @Query() query: FindCategoryProductsQuery,
  ): Promise<PaginatedResponseShape<CategoryProductCommonResponse>> {
    return this.productCategoryCreatorService.findAllProductsForCategory(param.categoryId, user, query);
  }

  @ApiOperation({ summary: 'Update a category' })
  @TransformResponse(StoreCategoryCreatorResponse)
  @Patch('/one/:categoryId')
  public async updateCategory(
    @User() user: Express.User,
    @Param() params: FindCategoryIdDto,
    @Body() body: UpdateCategoryBody,
  ): Promise<StoreCategoryCreatorResponse> {
    return this.productCategoryCreatorService.updateCategory(params.categoryId, user, body);
  }

  @ApiOperation({ summary: 'Delete a category' })
  @TransformResponse(StoreCategoryCreatorResponse)
  @Delete('/one/:categoryId')
  public async deleteCategory(
    @User() user: Express.User,
    @Param() params: FindCategoryIdDto,
  ): Promise<StoreCategoryCreatorResponse> {
    return this.productCategoryCreatorService.deleteCategory(params.categoryId, user);
  }
}
