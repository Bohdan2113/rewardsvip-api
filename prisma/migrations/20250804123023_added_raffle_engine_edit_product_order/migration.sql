/*
  Warnings:

  - You are about to drop the column `store_id` on the `product-order` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[order_id]` on the table `transactions` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[user_id,store_id]` on the table `wallets` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `product_id` to the `product-order` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "RaffleStatus" AS ENUM ('ACTIVE', 'DRAW', 'PENDING', 'FINISHED');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "OrderStatus" ADD VALUE 'PROCESS';
ALTER TYPE "OrderStatus" ADD VALUE 'RESERVED';
ALTER TYPE "OrderStatus" ADD VALUE 'ARCHIVED';

-- AlterEnum
ALTER TYPE "ProductStatus" ADD VALUE 'UNSALEABLE';

-- DropForeignKey
ALTER TABLE "product-order" DROP CONSTRAINT "product-order_store_id_fkey";

-- DropForeignKey
ALTER TABLE "product-order" DROP CONSTRAINT "product-order_user_id_fkey";

-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT "transactions_order_id_fkey";

-- AlterTable
ALTER TABLE "product-order" DROP COLUMN "store_id",
ADD COLUMN     "additional" JSONB,
ADD COLUMN     "product_id" INTEGER NOT NULL,
ADD COLUMN     "quantity" INTEGER NOT NULL DEFAULT 1,
ALTER COLUMN "user_id" DROP NOT NULL;

-- CreateTable
CREATE TABLE "raffle_ticket" (
    "id" SERIAL NOT NULL,
    "ticket_number" INTEGER NOT NULL,
    "is_winner" BOOLEAN NOT NULL DEFAULT false,
    "raffle_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "raffle_ticket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_raffles" (
    "id" SERIAL NOT NULL,
    "entry_cost" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "product_image" TEXT,
    "max_entries" INTEGER,
    "max_entries_per_user" INTEGER,
    "winners_quantity" INTEGER NOT NULL DEFAULT 1,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "owner_id" INTEGER,
    "store_id" INTEGER NOT NULL,
    "prize_id" TEXT NOT NULL,
    "hide_prize" BOOLEAN NOT NULL DEFAULT false,
    "status" "RaffleStatus" NOT NULL DEFAULT 'PENDING',
    "start_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "end_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "store_raffles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "raffle_ticket:user_id_raffle_id:asc_btree" ON "raffle_ticket"("user_id" ASC, "raffle_id" ASC);

-- CreateIndex
CREATE INDEX "raffle_ticket:user_id_raffle_id:desc_btree" ON "raffle_ticket"("user_id" DESC, "raffle_id" DESC);

-- CreateIndex
CREATE INDEX "raffle_ticket:is_winner_raffle_id:asc_btree" ON "raffle_ticket"("is_winner" ASC, "raffle_id" ASC);

-- CreateIndex
CREATE INDEX "raffle_ticket:is_winner_raffle_id:desc_btree" ON "raffle_ticket"("is_winner" DESC, "raffle_id" DESC);

-- CreateIndex
CREATE INDEX "raffle_ticket:created_at:asc_btree" ON "raffle_ticket"("created_at" ASC);

-- CreateIndex
CREATE INDEX "raffle_ticket:created_at:desc_btree" ON "raffle_ticket"("created_at" DESC);

-- CreateIndex
CREATE INDEX "raffle_ticket:updated_at:asc_btree" ON "raffle_ticket"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "raffle_ticket:updated_at:desc_btree" ON "raffle_ticket"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "raffle_ticket_ticket_number_raffle_id_key" ON "raffle_ticket"("ticket_number", "raffle_id");

-- CreateIndex
CREATE INDEX "raffle:owner_id:asc_btree" ON "store_raffles"("owner_id" ASC);

-- CreateIndex
CREATE INDEX "raffle:owner_id:desc_btree" ON "store_raffles"("owner_id" DESC);

-- CreateIndex
CREATE INDEX "raffle:slug:asc_btree" ON "store_raffles"("slug" ASC);

-- CreateIndex
CREATE INDEX "raffle:slug:desc_btree" ON "store_raffles"("slug" DESC);

-- CreateIndex
CREATE INDEX "raffle:created_at:asc_btree" ON "store_raffles"("created_at" ASC);

-- CreateIndex
CREATE INDEX "raffle:created_at:desc_btree" ON "store_raffles"("created_at" DESC);

-- CreateIndex
CREATE INDEX "raffle:updated_at:asc_btree" ON "store_raffles"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "raffle:updated_at:desc_btree" ON "store_raffles"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "raffle:start_at:asc_btree" ON "store_raffles"("start_at" ASC);

-- CreateIndex
CREATE INDEX "raffle:start_at:desc_btree" ON "store_raffles"("start_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "store_raffles_store_id_slug_key" ON "store_raffles"("store_id", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_order_id_key" ON "transactions"("order_id");

-- CreateIndex
CREATE UNIQUE INDEX "wallets_user_id_store_id_key" ON "wallets"("user_id", "store_id");

-- AddForeignKey
ALTER TABLE "product-order" ADD CONSTRAINT "product-order_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "store_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product-order" ADD CONSTRAINT "product-order_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "raffle_ticket" ADD CONSTRAINT "raffle_ticket_raffle_id_fkey" FOREIGN KEY ("raffle_id") REFERENCES "store_raffles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "raffle_ticket" ADD CONSTRAINT "raffle_ticket_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_raffles" ADD CONSTRAINT "store_raffles_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_raffles" ADD CONSTRAINT "store_raffles_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_raffles" ADD CONSTRAINT "store_raffles_prize_id_fkey" FOREIGN KEY ("prize_id") REFERENCES "product-order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "product-order"("id") ON DELETE CASCADE ON UPDATE CASCADE;
