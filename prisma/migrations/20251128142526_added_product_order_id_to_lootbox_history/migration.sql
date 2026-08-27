/*
Warnings:

- A unique constraint covering the columns `[product_order_id]` on the table `lootbox_open_histories` will be added. If there are existing duplicate values, this will fail.
- Added the required column `product_order_id` to the `lootbox_open_histories` table without a default value. This is not possible if the table is not empty.

*/
DELETE FROM "lootbox_open_histories";

-- AlterTable
ALTER TABLE "lootbox_open_histories"
ADD COLUMN "product_order_id" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "lootbox_open_histories_product_order_id_key" ON "lootbox_open_histories" ("product_order_id");

-- AddForeignKey
ALTER TABLE "lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_product_order_id_fkey" FOREIGN KEY ("product_order_id") REFERENCES "product-order" ("id") ON DELETE CASCADE ON UPDATE CASCADE;
