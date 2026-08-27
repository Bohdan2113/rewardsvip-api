-- CreateEnum
CREATE TYPE "public"."RaffleTypes" AS ENUM ('GEM', 'TIME_BASED', 'WAGER');

-- AlterTable
ALTER TABLE "public"."store_raffles" ADD COLUMN     "type" "public"."RaffleTypes" NOT NULL DEFAULT 'GEM';

-- CreateIndex
CREATE INDEX "raffle:type:asc_btree" ON "public"."store_raffles"("type" ASC);

-- CreateIndex
CREATE INDEX "raffle:type:desc_btree" ON "public"."store_raffles"("type" DESC);
