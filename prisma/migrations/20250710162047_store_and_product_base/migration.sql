/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `stores` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `stores` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "OrderStatus" AS ENUM ('CREATED', 'PENDING', 'SHIPPED', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ProductStatus" AS ENUM ('DRAFT', 'ACTIVE', 'OUT_OF_STOCK', 'DISCONTINUED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "StoreStatus" AS ENUM ('DRAFT', 'PENDING', 'ACTIVE', 'SUSPENDED', 'DISABLED', 'ARCHIVED');

-- DropIndex
DROP INDEX "users:description:gin";

-- AlterTable
ALTER TABLE "stores"
  ADD COLUMN "slug" TEXT;
UPDATE "stores"
SET slug = LOWER(type::text);
ALTER TABLE "stores"
  ALTER COLUMN slug SET NOT NULL;
ALTER TABLE "stores"
  ADD COLUMN "status" "StoreStatus" NOT NULL DEFAULT 'DRAFT';

-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "order_id" TEXT;

-- CreateTable
CREATE TABLE "product-order" (
    "id" TEXT NOT NULL,
    "status" "OrderStatus" NOT NULL DEFAULT 'CREATED',
    "store_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product-order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_products" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "status" "ProductStatus" NOT NULL DEFAULT 'ACTIVE',
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "price" DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    "product_name" TEXT NOT NULL,
    "product_image" TEXT,
    "description" TEXT,
    "store_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_products_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "product-order_id_key" ON "product-order"("id");

-- CreateIndex
CREATE INDEX "product-order:created_at:asc_btree" ON "product-order"("created_at" ASC);

-- CreateIndex
CREATE INDEX "product-order:created_at:desc_btree" ON "product-order"("created_at" DESC);

-- CreateIndex
CREATE INDEX "product-order:updated_at:asc_btree" ON "product-order"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "product-order:updated_at:desc_btree" ON "product-order"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "store_products_product_name_store_id_idx" ON "store_products"("product_name", "store_id");

-- CreateIndex
CREATE INDEX "store_products_slug_idx" ON "store_products"("slug");

-- CreateIndex
CREATE INDEX "store_products:created_at:asc_btree" ON "store_products"("created_at" ASC);

-- CreateIndex
CREATE INDEX "store_products:created_at:desc_btree" ON "store_products"("created_at" DESC);

-- CreateIndex
CREATE INDEX "store_products:updated_at:asc_btree" ON "store_products"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "store_products:updated_at:desc_btree" ON "store_products"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "store_products_store_id_slug_key" ON "store_products"("store_id", "slug");

-- CreateIndex
CREATE INDEX "stores:slug:btree" ON "stores"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "stores_slug_key" ON "stores"("slug");

-- AddForeignKey
ALTER TABLE "product-order" ADD CONSTRAINT "product-order_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "store_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product-order" ADD CONSTRAINT "product-order_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_products" ADD CONSTRAINT "store_products_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "product-order"("id") ON DELETE SET NULL ON UPDATE CASCADE;
