-- CreateEnum
CREATE TYPE "ProductUsage" AS ENUM ('CASE', 'STORE', 'RAFFLE');

-- AlterTable
ALTER TABLE "store_products" ADD COLUMN     "usage" "ProductUsage"[] DEFAULT ARRAY[]::"ProductUsage"[];

-- CreateIndex
CREATE INDEX "store_products:type:asc_btree" ON "store_products"("type" ASC);

-- CreateIndex
CREATE INDEX "store_products:type:desc_btree" ON "store_products"("type" DESC);

-- CreateIndex
CREATE INDEX "store_products:usages:gin" ON "store_products" USING GIN ("usage" array_ops);
