/*
  Warnings:

  - Added the required column `creator_id` to the `offers_exclusive` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "offers_exclusive" ADD COLUMN     "creator_id" INTEGER NOT NULL,
ADD COLUMN     "how_to_claim" TEXT[],
ALTER COLUMN "position" SET DEFAULT 'MAIN';

-- CreateIndex
CREATE INDEX "offers_exclusive:creator_id:asc_btree" ON "offers_exclusive"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "offers_exclusive:creator_id:desc_btree" ON "offers_exclusive"("creator_id" DESC);

-- AddForeignKey
ALTER TABLE "offers_exclusive" ADD CONSTRAINT "offers_exclusive_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
