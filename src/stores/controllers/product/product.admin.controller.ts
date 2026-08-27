import { AdminPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedAdminPermissions } from '@app/common/shared/decorators/admin-permissions.decorator';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { PaginatedResponse, PaginatedResponseShape } from '@app/common/shared/dto/response/paginated.response';
import { ImageFilePipe } from '@app/common/shared/pipes/image-file.pipe';
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreateProductBody } from 'src/stores/dto/product/requests/body/add-product-base.body';
import { UpdateProductBody } from 'src/stores/dto/product/requests/body/update-product.body';
import { FindProductIdDto } from 'src/stores/dto/product/requests/param/find-product.admin.param';
import { FindStoreProductsAdminQuery } from 'src/stores/dto/product/requests/query/find-products.admin.query';
import { StoreProductAdminResponse } from 'src/stores/dto/product/responses/find-products.admin.response';
import { ProductsAdminService } from 'src/stores/services/product/product.admin.service';
import { FindProductSlugDto } from '../../dto/product/requests/param/find-product.creator.param';
import { ProductStatisticCreatorResponse } from '../../dto/product/responses/product-statistic.creator.response';

@ApiTags('Store Products [AS ADMIN]')
@Controller('/admin/product-manage')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.ADMIN])
@AllowedAdminPermissions([AdminPermission.STORES_MANAGEMENT])
export class ProductAdminController {
  constructor(private readonly productsAdminService: ProductsAdminService) {}

  @ApiOperation({ summary: 'Add Product To Global Market' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseInterceptors(FileInterceptor('productImage'))
  @TransformResponse(StoreProductAdminResponse)
  @Post('/global')
  public async addProduct(
    @Body() dto: CreateProductBody,
    @UploadedFile(ImageFilePipe(false)) productImage?: Express.Multer.File,
  ): Promise<StoreProductAdminResponse> {
    dto.productImage = productImage;
    return await this.productsAdminService.addProductGlobal(dto);
  }

  @ApiOperation({ summary: 'Add Product To Streamer Market' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseInterceptors(FileInterceptor('productImage'))
  @TransformResponse(StoreProductAdminResponse)
  @Post('/streamer/:id')
  public async addStreamerProduct(
    @Body() dto: CreateProductBody,
    @Param() params: FindProductIdDto,
    @UploadedFile(ImageFilePipe(false)) productImage?: Express.Multer.File,
  ): Promise<StoreProductAdminResponse> {
    dto.productImage = productImage;
    return await this.productsAdminService.addProductStreamer(params.id, dto);
  }

  @ApiOperation({ summary: 'Find all product' })
  @TransformResponse(PaginatedResponse(StoreProductAdminResponse))
  @Get('/all')
  public async findAllProduct(
    @Query() query: FindStoreProductsAdminQuery,
  ): Promise<PaginatedResponseShape<StoreProductAdminResponse>> {
    return this.productsAdminService.findAllStoreProducts(query);
  }

  @ApiOperation({ summary: 'Find one product' })
  @TransformResponse(StoreProductAdminResponse)
  @Get('/one/:id')
  public async findOneProduct(@Param() params: FindProductIdDto): Promise<StoreProductAdminResponse> {
    return this.productsAdminService.findOneProduct(params.id);
  }

  @ApiOperation({ summary: 'Find one product statistic' })
  @TransformResponse(ProductStatisticCreatorResponse)
  @Get('/one/:slug/statistics')
  public async findOneProductStatistic(@Param() params: FindProductSlugDto): Promise<ProductStatisticCreatorResponse> {
    return this.productsAdminService.findOneProductStatistic(params.slug);
  }

  @ApiOperation({ summary: 'Update a product' })
  @ApiConsumes('application/json')
  @TransformResponse(StoreProductAdminResponse)
  @UseInterceptors(FileInterceptor('productImage'))
  @Patch('/one/:id')
  public async updateProduct(
    @Param() params: FindProductIdDto,
    @Body() dto: UpdateProductBody,
    @UploadedFile(ImageFilePipe(false)) productImage?: Express.Multer.File,
  ): Promise<StoreProductAdminResponse> {
    dto.productImage = productImage;
    return this.productsAdminService.updateProduct(params.id, dto);
  }
}
