/*
  Warnings:

  - You are about to drop the column `discord_id` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `google_id` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `kick_id` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `steam_id` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `twitch_id` on the `users` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "ProviderEnum" AS ENUM ('Kick', 'Google', 'Discord', 'Twitch', 'Steam');

-- DropIndex
DROP INDEX "users:discord_id:asc_btree";

-- DropIndex
DROP INDEX "users:discord_id:desc_btree";

-- DropIndex
DROP INDEX "users:google_id:asc_btree";

-- DropIndex
DROP INDEX "users:google_id:desc_btree";

-- DropIndex
DROP INDEX "users:kick_id:asc_btree";

-- DropIndex
DROP INDEX "users:kick_id:desc_btree";

-- DropIndex
DROP INDEX "users:steam_id:asc_btree";

-- DropIndex
DROP INDEX "users:steam_id:desc_btree";

-- DropIndex
DROP INDEX "users:twitch_id:asc_btree";

-- DropIndex
DROP INDEX "users:twitch_id:desc_btree";

-- DropIndex
DROP INDEX "users_discord_id_key";

-- DropIndex
DROP INDEX "users_google_id_key";

-- DropIndex
DROP INDEX "users_kick_id_key";

-- DropIndex
DROP INDEX "users_steam_id_key";

-- DropIndex
DROP INDEX "users_twitch_id_key";

-- AlterTable
ALTER TABLE "users" DROP COLUMN "discord_id",
DROP COLUMN "google_id",
DROP COLUMN "kick_id",
DROP COLUMN "steam_id",
DROP COLUMN "twitch_id";

-- CreateTable
CREATE TABLE "users_oauth_tokens" (
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "provider" "ProviderEnum" NOT NULL,
    "account_id" TEXT NOT NULL,
    "access_token" TEXT NOT NULL,
    "access_token_expires_at" TIMESTAMP(3),
    "refresh_token" TEXT NOT NULL,
    "refresh_token_expires_at" TIMESTAMP(3),
    "user_id" INTEGER NOT NULL,

    CONSTRAINT "users_oauth_tokens_pkey" PRIMARY KEY ("provider","user_id")
);

-- CreateIndex
CREATE INDEX "users_oauth_tokens:created_at:asc_btree" ON "users_oauth_tokens"("created_at" ASC);

-- CreateIndex
CREATE INDEX "users_oauth_tokens:created_at:desc_btree" ON "users_oauth_tokens"("created_at" DESC);

-- CreateIndex
CREATE INDEX "users_oauth_tokens:updated_at:asc_btree" ON "users_oauth_tokens"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "users_oauth_tokens:updated_at:desc_btree" ON "users_oauth_tokens"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "users_oauth_tokens:user_id:asc_btree" ON "users_oauth_tokens"("user_id" ASC);

-- CreateIndex
CREATE INDEX "users_oauth_tokens:user_id:desc_btree" ON "users_oauth_tokens"("user_id" DESC);

-- CreateIndex
CREATE INDEX "users_oauth_tokens:account_id:asc_btree" ON "users_oauth_tokens"("account_id" ASC);

-- CreateIndex
CREATE INDEX "users_oauth_tokens:account_id:desc_btree" ON "users_oauth_tokens"("account_id" DESC);

-- CreateIndex
CREATE INDEX "users_oauth_tokens:provider:asc_btree" ON "users_oauth_tokens"("provider" ASC);

-- CreateIndex
CREATE INDEX "users_oauth_tokens:provider:desc_btree" ON "users_oauth_tokens"("provider" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "users_oauth_tokens_provider_account_id_key" ON "users_oauth_tokens"("provider", "account_id");

-- AddForeignKey
ALTER TABLE "users_oauth_tokens" ADD CONSTRAINT "users_oauth_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
