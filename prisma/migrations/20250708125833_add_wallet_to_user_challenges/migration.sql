/*
  Warnings:

  - Added the required column `wallet_id` to the `user_challenges` table without a default value. This is not possible if the table is not empty.

*/


-- AlterTable
DELETE FROM "user_challenges";
ALTER TABLE "user_challenges" ADD COLUMN     "wallet_id" INTEGER NOT NULL;

-- CreateIndex
CREATE INDEX "user_challenges:wallet_id:asc_btree" ON "user_challenges"("wallet_id" ASC);

-- CreateIndex
CREATE INDEX "user_challenges:wallet_id:desc_btree" ON "user_challenges"("wallet_id" ASC);

-- AddForeignKey
ALTER TABLE "user_challenges" ADD CONSTRAINT "user_challenges_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
