/*
  Warnings:

  - You are about to drop the column `social_links` on the `coming_soon` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "coming_soon:created_at:asc_btree";

-- DropIndex
DROP INDEX "coming_soon:created_at:desc_btree";

-- AlterTable
ALTER TABLE "coming_soon" DROP COLUMN "social_links",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "discord" TEXT,
ADD COLUMN     "telegram" TEXT;

-- CreateIndex
CREATE INDEX "coming_soon:email:desc_btree" ON "coming_soon"("email" DESC);

-- CreateIndex
CREATE INDEX "coming_soon:email:gin" ON "coming_soon" USING GIN ("email" gin_trgm_ops);

-- RenameIndex
ALTER INDEX "coming_soon_email_idx" RENAME TO "coming_soon:email:asc_btree";
