-- AlterTable
ALTER TABLE "transactions" ADD COLUMN     "raffle_id" INTEGER;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_raffle_id_fkey" FOREIGN KEY ("raffle_id") REFERENCES "store_raffles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
