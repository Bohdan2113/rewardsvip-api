/*
  Warnings:

  - The values [CREATED,RESERVED,ARCHIVED] on the enum `OrderStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [ROLLBACK] on the enum `TransactionType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `product_order_id` on the `lootbox_open_histories` table. All the data in the column will be lost.
  - The `order_id` column on the `notifications` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - The primary key for the `product-order` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `additional` on the `product-order` table. All the data in the column will be lost.
  - The `order_id` column on the `transactions` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - A unique constraint covering the columns `[inventory_item_id]` on the table `lootbox_open_histories` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `inventory_item_id` to the `lootbox_open_histories` table without a default value. This is not possible if the table is not empty.
  - Added the required column `delivery_date_from` to the `product-order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `delivery_date_to` to the `product-order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `delivery_method` to the `product-order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `inventory_item_id` to the `product-order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recipient_address_line_one` to the `product-order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recipient_city` to the `product-order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recipient_country_code` to the `product-order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recipient_email` to the `product-order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recipient_name` to the `product-order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recipient_phone` to the `product-order` table without a default value. This is not possible if the table is not empty.
  - Added the required column `recipient_postal_code` to the `product-order` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `id` on the `product-order` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Made the column `user_id` on table `product-order` required. This step will fail if there are existing NULL values in that column.
  - Changed the type of `prize_id` on the `store_raffles` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/

DROP VIEW "users_statistics";
DROP VIEW "creators_statistics";
DROP VIEW "subscriptions_statistics";

DELETE FROM "transactions";
DELETE FROM "product-order";
DELETE FROM "notifications";
DELETE FROM "store_raffles";
DELETE FROM "lootbox_open_histories";

-- CreateEnum
CREATE TYPE "OrderDeliveryMethod" AS ENUM ('COURIER', 'PICKUP', 'POST');

-- AlterEnum
BEGIN;
CREATE TYPE "OrderStatus_new" AS ENUM ('PENDING', 'PROCESS', 'SHIPPED', 'COMPLETED', 'CANCELLED');
ALTER TABLE "public"."product-order" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "product-order" ALTER COLUMN "status" TYPE "OrderStatus_new" USING ("status"::text::"OrderStatus_new");
ALTER TYPE "OrderStatus" RENAME TO "OrderStatus_old";
ALTER TYPE "OrderStatus_new" RENAME TO "OrderStatus";
DROP TYPE "public"."OrderStatus_old";
ALTER TABLE "product-order" ALTER COLUMN "status" SET DEFAULT 'PENDING';
COMMIT;

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "StaffPermission" ADD VALUE 'INVENTORIES_MANAGEMENT';
ALTER TYPE "StaffPermission" ADD VALUE 'ORDERS_MANAGEMENT';

-- AlterEnum
BEGIN;
CREATE TYPE "TransactionType_new" AS ENUM ('CREDIT', 'DEBIT', 'RESET');
ALTER TABLE "transactions" ALTER COLUMN "type" TYPE "TransactionType_new" USING ("type"::text::"TransactionType_new");
ALTER TYPE "TransactionType" RENAME TO "TransactionType_old";
ALTER TYPE "TransactionType_new" RENAME TO "TransactionType";
DROP TYPE "public"."TransactionType_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "lootbox_open_histories" DROP CONSTRAINT "lootbox_open_histories_product_order_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_order_id_fkey";

-- DropForeignKey
ALTER TABLE "store_raffles" DROP CONSTRAINT "store_raffles_prize_id_fkey";

-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT "transactions_order_id_fkey";

-- DropIndex
DROP INDEX "lootbox_open_histories_product_order_id_key";

-- DropIndex
DROP INDEX "product-order_id_key";

-- AlterTable
ALTER TABLE "lootbox_open_histories" DROP COLUMN "product_order_id",
ADD COLUMN     "inventory_item_id" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "notifications" DROP COLUMN "order_id",
ADD COLUMN     "order_id" UUID;

-- AlterTable
ALTER TABLE "product-order" DROP CONSTRAINT "product-order_pkey",
DROP COLUMN "additional",
ADD COLUMN     "delivery_date_from" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "delivery_date_to" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "delivery_method" "OrderDeliveryMethod" NOT NULL,
ADD COLUMN     "inventory_item_id" INTEGER NOT NULL,
ADD COLUMN     "recipient_address_line_one" TEXT NOT NULL,
ADD COLUMN     "recipient_address_line_two" TEXT,
ADD COLUMN     "recipient_city" TEXT NOT NULL,
ADD COLUMN     "recipient_comment" TEXT,
ADD COLUMN     "recipient_country_code" TEXT NOT NULL,
ADD COLUMN     "recipient_email" TEXT NOT NULL,
ADD COLUMN     "recipient_name" TEXT NOT NULL,
ADD COLUMN     "recipient_phone" TEXT NOT NULL,
ADD COLUMN     "recipient_postal_code" TEXT NOT NULL,
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'PENDING',
ALTER COLUMN "user_id" SET NOT NULL,
ADD CONSTRAINT "product-order_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "store_raffles" DROP COLUMN "prize_id",
ADD COLUMN     "prize_id" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "support_tickets" ADD COLUMN     "product_order_id" UUID;

-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "inventory_item_id" INTEGER,
DROP COLUMN "order_id",
ADD COLUMN     "order_id" UUID;

-- CreateTable
CREATE TABLE "inventories_items" (
    "id" SERIAL NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" INTEGER NOT NULL,
    "store_product_id" INTEGER NOT NULL,
    "price" DECIMAL(65,30) NOT NULL,

    CONSTRAINT "inventories_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "inventories_items:created_at:asc_btree" ON "inventories_items"("created_at" ASC);

-- CreateIndex
CREATE INDEX "inventories_items:created_at:desc_btree" ON "inventories_items"("created_at" DESC);

-- CreateIndex
CREATE INDEX "inventories_items:updated_at:asc_btree" ON "inventories_items"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "inventories_items:updated_at:desc_btree" ON "inventories_items"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "inventories_items:is_deleted:asc_btree" ON "inventories_items"("is_deleted" ASC);

-- CreateIndex
CREATE INDEX "inventories_items:is_deleted:desc_btree" ON "inventories_items"("is_deleted" DESC);

-- CreateIndex
CREATE INDEX "inventories_items:user_id:asc_btree" ON "inventories_items"("user_id" ASC);

-- CreateIndex
CREATE INDEX "inventories_items:user_id:desc_btree" ON "inventories_items"("user_id" DESC);

-- CreateIndex
CREATE INDEX "inventories_items:store_product_id:asc_btree" ON "inventories_items"("user_id" ASC);

-- CreateIndex
CREATE INDEX "inventories_items:store_product_id:desc_btree" ON "inventories_items"("user_id" DESC);

-- CreateIndex
CREATE INDEX "inventories_items:price:asc_btree" ON "inventories_items"("price" ASC);

-- CreateIndex
CREATE INDEX "inventories_items:price:desc_btree" ON "inventories_items"("price" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "lootbox_open_histories_inventory_item_id_key" ON "lootbox_open_histories"("inventory_item_id");

-- CreateIndex
CREATE UNIQUE INDEX "notifications_order_id_key" ON "notifications"("order_id");

-- CreateIndex
CREATE INDEX "product-order:inventory_item_id:asc_btree" ON "product-order"("inventory_item_id" ASC);

-- CreateIndex
CREATE INDEX "product-order:inventory_item_id:desc_btree" ON "product-order"("inventory_item_id" DESC);

-- CreateIndex
CREATE INDEX "transactions:inventory_item_id:asc_btree" ON "transactions"("inventory_item_id" ASC);

-- CreateIndex
CREATE INDEX "transactions:inventory_item_id:desc_btree" ON "transactions"("inventory_item_id" DESC);

-- AddForeignKey
ALTER TABLE "inventories_items" ADD CONSTRAINT "inventories_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventories_items" ADD CONSTRAINT "inventories_items_store_product_id_fkey" FOREIGN KEY ("store_product_id") REFERENCES "store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_inventory_item_id_fkey" FOREIGN KEY ("inventory_item_id") REFERENCES "inventories_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "product-order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product-order" ADD CONSTRAINT "product-order_inventory_item_id_fkey" FOREIGN KEY ("inventory_item_id") REFERENCES "inventories_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_raffles" ADD CONSTRAINT "store_raffles_prize_id_fkey" FOREIGN KEY ("prize_id") REFERENCES "store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_product_order_id_fkey" FOREIGN KEY ("product_order_id") REFERENCES "product-order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_inventory_item_id_fkey" FOREIGN KEY ("inventory_item_id") REFERENCES "inventories_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "product-order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
