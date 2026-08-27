/*
  Warnings:

  - A unique constraint covering the columns `[steam_id]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "users" ADD COLUMN     "steam_id" TEXT,
ALTER COLUMN "email" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "users_steam_id_key" ON "users"("steam_id");

-- CreateIndex
CREATE INDEX "users:steam_id:asc_btree" ON "users"("steam_id" ASC);

-- CreateIndex
CREATE INDEX "users:steam_id:desc_btree" ON "users"("steam_id" DESC);
