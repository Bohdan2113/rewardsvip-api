/*
  Warnings:

  - You are about to drop the column `support_ticked_id` on the `product-order` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[support_ticket_id]` on the table `product-order` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `support_ticket_id` to the `product-order` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "product-order" DROP CONSTRAINT "product-order_support_ticked_id_fkey";

-- DropIndex
DROP INDEX "product-order:support_ticked_id:asc_btree";

-- DropIndex
DROP INDEX "product-order:support_ticked_id:desc_btree";

-- DropIndex
DROP INDEX "product-order_support_ticked_id_key";

-- AlterTable
ALTER TABLE "product-order" DROP COLUMN "support_ticked_id",
ADD COLUMN     "support_ticket_id" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "product-order_support_ticket_id_key" ON "product-order"("support_ticket_id");

-- CreateIndex
CREATE INDEX "product-order:support_ticket_id:asc_btree" ON "product-order"("support_ticket_id" ASC);

-- CreateIndex
CREATE INDEX "product-order:support_ticket_id:desc_btree" ON "product-order"("support_ticket_id" DESC);

-- AddForeignKey
ALTER TABLE "product-order" ADD CONSTRAINT "product-order_support_ticket_id_fkey" FOREIGN KEY ("support_ticket_id") REFERENCES "support_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
