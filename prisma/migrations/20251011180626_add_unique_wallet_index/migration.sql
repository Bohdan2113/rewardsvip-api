/*
  Warnings:

  - A unique constraint covering the columns `[user_id,store_id,type]` on the table `wallets` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."wallets_user_id_store_id_key";

-- CreateIndex
CREATE UNIQUE INDEX "wallets_user_id_store_id_type_key" ON "public"."wallets"("user_id", "store_id", "type");
