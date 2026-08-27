-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT "transactions_user_challenge_progress_id_fkey";

-- AlterTable
ALTER TABLE "transactions" ALTER COLUMN "user_challenge_progress_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_challenge_progress_id_fkey" FOREIGN KEY ("user_challenge_progress_id") REFERENCES "user_challenges"("id") ON DELETE SET NULL ON UPDATE CASCADE;
