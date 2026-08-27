/*
  Warnings:

  - A unique constraint covering the columns `[store_challenge_id]` on the table `challenge_meta` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."challenge_meta" ADD COLUMN     "claim_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "store_challenge_id" INTEGER,
ALTER COLUMN "last_complete" SET DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "chain_id" DROP NOT NULL,
ALTER COLUMN "user_id" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "challenge_meta_store_challenge_id_key" ON "public"."challenge_meta"("store_challenge_id");

-- AddForeignKey
ALTER TABLE "public"."challenge_meta" ADD CONSTRAINT "challenge_meta_store_challenge_id_fkey" FOREIGN KEY ("store_challenge_id") REFERENCES "public"."store_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;
