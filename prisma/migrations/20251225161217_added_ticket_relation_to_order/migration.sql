/*
Warnings:

- You are about to drop the column `product_order_id` on the `support_tickets` table. All the data in the column will be lost.
- A unique constraint covering the columns `[support_ticked_id]` on the table `product-order` will be added. If there are existing duplicate values, this will fail.
- Added the required column `support_ticked_id` to the `product-order` table without a default value. This is not possible if the table is not empty.

*/
DELETE FROM "product-order";

-- DropForeignKey
ALTER TABLE "support_tickets"
DROP CONSTRAINT "support_tickets_product_order_id_fkey";

-- AlterTable
ALTER TABLE "product-order"
ADD COLUMN "support_ticked_id" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "support_tickets"
DROP COLUMN "product_order_id";

-- CreateIndex
CREATE UNIQUE INDEX "product-order_support_ticked_id_key" ON "product-order" ("support_ticked_id");

-- CreateIndex
CREATE INDEX "product-order:support_ticked_id:asc_btree" ON "product-order" ("support_ticked_id" ASC);

-- CreateIndex
CREATE INDEX "product-order:support_ticked_id:desc_btree" ON "product-order" ("support_ticked_id" DESC);

-- AddForeignKey
ALTER TABLE "product-order" ADD CONSTRAINT "product-order_support_ticked_id_fkey" FOREIGN KEY ("support_ticked_id") REFERENCES "support_tickets" ("id") ON DELETE CASCADE ON UPDATE CASCADE;
