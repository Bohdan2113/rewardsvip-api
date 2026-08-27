/*
  Warnings:

  - You are about to drop the column `leaderboards_excluded` on the `subscriptions` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "LeaderboardExcludeType" AS ENUM ('GLOBAL', 'LEADERBOARD');

-- AlterTable
ALTER TABLE "subscriptions" DROP COLUMN "leaderboards_excluded";

-- CreateTable
CREATE TABLE "leaderboards_excludes" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "type" "LeaderboardExcludeType" NOT NULL,
    "casino_id" TEXT,
    "casino_username" TEXT,
    "creator_id" INTEGER NOT NULL,
    "provider_id" INTEGER NOT NULL,
    "leaderboard_id" INTEGER,

    CONSTRAINT "leaderboards_excludes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "leaderboards_excludes:created_at:asc_btree" ON "leaderboards_excludes"("created_at" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_excludes:created_at:desc_btree" ON "leaderboards_excludes"("created_at" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_excludes:updated_at:asc_btree" ON "leaderboards_excludes"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_excludes:updated_at:desc_btree" ON "leaderboards_excludes"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_excludes:creator_id:asc_btree" ON "leaderboards_excludes"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_excludes:creator_id:desc_btree" ON "leaderboards_excludes"("creator_id" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_excludes:type:asc_btree" ON "leaderboards_excludes"("type" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_excludes:type:desc_btree" ON "leaderboards_excludes"("type" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_excludes:provider_id:asc_btree" ON "leaderboards_excludes"("provider_id" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_excludes:provider_id:desc_btree" ON "leaderboards_excludes"("provider_id" DESC);

-- CreateIndex
CREATE INDEX "leaderboards_excludes:leaderboard_id:asc_btree" ON "leaderboards_excludes"("leaderboard_id" ASC);

-- CreateIndex
CREATE INDEX "leaderboards_excludes:leaderboard_id:desc_btree" ON "leaderboards_excludes"("leaderboard_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "leaderboards_excludes_provider_id_casino_id_key" ON "leaderboards_excludes"("provider_id", "casino_id");

-- CreateIndex
CREATE UNIQUE INDEX "leaderboards_excludes_provider_id_casino_username_key" ON "leaderboards_excludes"("provider_id", "casino_username");

-- AddForeignKey
ALTER TABLE "leaderboards_excludes" ADD CONSTRAINT "leaderboards_excludes_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_excludes" ADD CONSTRAINT "leaderboards_excludes_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_excludes" ADD CONSTRAINT "leaderboards_excludes_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;
