import { Module } from '@nestjs/common';
import { FilesModule } from 'src/files/files.module';
import { TransactionsModule } from 'src/transactions/transactions.module';
import { ProductCategoryAdminController } from './controllers/product-category/product-category.admin.controller';
import { ProductCategoryCreatorController } from './controllers/product-category/product-category.creator.controller';
import { ProductCategoryPublicController } from './controllers/product-category/product-category.public.controller';
import { ProductAdminController } from './controllers/product/product.admin.controller';
import { ProductCreatorController } from './controllers/product/product.creator.controller';
import { ProductPublicController } from './controllers/product/product.public.controller';
import { ProductUsersController } from './controllers/product/product.user.controller';
import { StoreAdminController } from './controllers/store-manage/store-manage.admin.controller';
import { StoreCreatorController } from './controllers/store-manage/store-manage.creator.controller';
import { StorePublicController } from './controllers/store-manage/store-manage.public.controller';
import { StoreUserController } from './controllers/store-manage/store-manage.user.controller';
import { ProductCategoryAdminService } from './services/product-category/product-category.admin.service';
import { ProductCategoryCreatorService } from './services/product-category/product-category.creator.service';
import { ProductCategoryPublicService } from './services/product-category/product-category.public.service';
import { ProductsAdminService } from './services/product/product.admin.service';
import { ProductsCreatorService } from './services/product/product.creator.service';
import { ProductsPublicService } from './services/product/product.public.service';
import { ProductsUserService } from './services/product/product.user.service';
import { StoreAdminService } from './services/store-manage/store.admin.service';
import { StoreCreatorService } from './services/store-manage/store.creator.service';
import { StorePublicService } from './services/store-manage/store.public.service';
import { StoreUserService } from './services/store-manage/store.user.service';
import { StoresNotificationsService } from './services/stores.notifications.service';

@Module({
  imports: [FilesModule, TransactionsModule],
  controllers: [
    ProductAdminController,
    ProductCreatorController,
    ProductUsersController,
    ProductPublicController,

    StoreAdminController,
    StoreCreatorController,
    StoreUserController,
    StorePublicController,

    ProductCategoryAdminController,
    ProductCategoryCreatorController,
    ProductCategoryPublicController,
  ],
  providers: [
    ProductsAdminService,
    ProductsCreatorService,
    ProductsUserService,
    ProductsPublicService,

    StoreAdminService,
    StoreCreatorService,
    StoreUserService,
    StorePublicService,

    ProductCategoryAdminService,
    ProductCategoryCreatorService,
    ProductCategoryPublicService,

    StoresNotificationsService,
  ],
  exports: [StoreUserService, StoreCreatorService],
})
export class StoresModule {}
