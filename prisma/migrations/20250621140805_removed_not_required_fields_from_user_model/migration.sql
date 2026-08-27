/*
  Warnings:

  - You are about to drop the column `discord_refresh_token` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `kick_refresh_token` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `telegram` on the `users` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "users:telegram:asc_btree";

-- DropIndex
DROP INDEX "users:telegram:desc_btree";

-- DropIndex
DROP INDEX "users:telegram:gin";

-- DropIndex
DROP INDEX "users_discord_refresh_token_key";

-- DropIndex
DROP INDEX "users_kick_refresh_token_key";

-- AlterTable
ALTER TABLE "users" DROP COLUMN "discord_refresh_token",
DROP COLUMN "kick_refresh_token",
DROP COLUMN "telegram";
