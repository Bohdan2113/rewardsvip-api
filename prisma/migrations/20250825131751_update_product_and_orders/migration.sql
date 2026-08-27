-- CreateEnum
CREATE TYPE "public"."ProductType" AS ENUM ('DIGITAL', 'MERCH');

-- AlterTable
ALTER TABLE "public"."store_products" ADD COLUMN     "type" "public"."ProductType" NOT NULL DEFAULT 'DIGITAL';

-- CreateIndex
CREATE INDEX "product-order_user_id_status_idx" ON "public"."product-order"("user_id", "status");

-- CreateIndex
CREATE INDEX "product-order_status_idx" ON "public"."product-order"("status");

-- CreateIndex
CREATE INDEX "store_products_store_id_status_slug_idx" ON "public"."store_products"("store_id", "status", "slug");

-- RenameIndex
ALTER INDEX "public"."store_products:product_id_store_id:asc_btree" RENAME TO "store_products_product_name_store_id_idx";
