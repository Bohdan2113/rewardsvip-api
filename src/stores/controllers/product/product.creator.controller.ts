import { StaffPermission, UserRole } from '@app/common/prisma/.generated/enums';
import { AllowedRoles } from '@app/common/shared/decorators/roles.decorator';
import { AllowedStaffPermissions } from '@app/common/shared/decorators/staff-permissions.decorator';
import { TransformResponse } from '@app/common/shared/decorators/transform-response.decorator';
import { User } from '@app/common/shared/decorators/user.decorator';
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
import { FindProductSlugDto } from 'src/raffle/dto/requests/params/find-product.creator.param';
import { CreateProductBody } from 'src/stores/dto/product/requests/body/add-product-base.body';
import { UpdateProductBody } from 'src/stores/dto/product/requests/body/update-product.body';
import { FindStoreProductsCreatorQuery } from 'src/stores/dto/product/requests/query/find-products.creator.query';
import { StoreProductAdminResponse } from 'src/stores/dto/product/responses/find-products.admin.response';
import { StoreProductCreatorResponse } from 'src/stores/dto/product/responses/find-products.creator.response';
import { ProductsCreatorService } from 'src/stores/services/product/product.creator.service';
import { ProductStatisticCreatorResponse } from '../../dto/product/responses/product-statistic.creator.response';

@ApiTags('Store Products [AS CREATOR]')
@Controller('/creator/product-manage')
@UseGuards(AuthGuard)
@AllowedRoles([UserRole.CREATOR])
@AllowedStaffPermissions([StaffPermission.STORES_MANAGEMENT])
export class ProductCreatorController {
  constructor(private readonly productsCreatorService: ProductsCreatorService) {}

  @ApiOperation({ summary: 'Find all creator market products' })
  @TransformResponse(PaginatedResponse(StoreProductAdminResponse))
  @Get('/all')
  public async findCreatorAllProduct(
    @User() user: Express.User,
    @Query() query: FindStoreProductsCreatorQuery,
  ): Promise<PaginatedResponseShape<StoreProductCreatorResponse>> {
    return this.productsCreatorService.findCreatorAllProducts(user.id, query);
  }

  @ApiOperation({ summary: 'Find one creator market product' })
  @TransformResponse(StoreProductCreatorResponse)
  @Get('/one/:slug')
  public async findOneProduct(
    @User() user: Express.User,
    @Param('slug') slug: string,
  ): Promise<StoreProductCreatorResponse> {
    return this.productsCreatorService.findCreatorOneProduct(user.id, slug);
  }

  @ApiOperation({ summary: 'Find one product statistic' })
  @TransformResponse(ProductStatisticCreatorResponse)
  @Get('/one/:slug/statistics')
  public async findOneProductStatistic(
    @User() user: Express.User,
    @Param() params: FindProductSlugDto,
  ): Promise<ProductStatisticCreatorResponse> {
    return this.productsCreatorService.findCreatorOneProductStatistic(user.id, params.slug);
  }

  @ApiOperation({ summary: 'Add product to creator market' })
  @ApiConsumes('application/json', 'multipart/form-data')
  @UseInterceptors(FileInterceptor('productImage'))
  @TransformResponse(StoreProductCreatorResponse)
  @Post('/one')
  public async addCreatorProduct(
    @User() user: Express.User,
    @Body() body: CreateProductBody,
    @UploadedFile(ImageFilePipe(false)) productImage?: Express.Multer.File,
  ): Promise<StoreProductCreatorResponse> {
    return await this.productsCreatorService.addCreatorProduct(
      user.id,
      Object.assign<typeof body, Pick<typeof body, 'productImage'>>(body, {
        productImage: productImage ?? body.productImage,
      }),
    );
  }

  @ApiOperation({ summary: 'Update creator market product' })
  @UseInterceptors(FileInterceptor('productImage'))
  @TransformResponse(StoreProductCreatorResponse)
  @Patch('/one/:slug')
  public async updateProduct(
    @User() user: Express.User,
    @Param() params: FindProductSlugDto,
    @Body() body: UpdateProductBody,
    @UploadedFile(ImageFilePipe(false)) productImage?: Express.Multer.File,
  ): Promise<StoreProductCreatorResponse> {
    return this.productsCreatorService.updateCreatorProduct(
      user.id,
      params.slug,
      Object.assign<typeof body, Pick<typeof body, 'productImage'>>(body, {
        productImage: productImage ?? body.productImage,
      }),
    );
  }
}
