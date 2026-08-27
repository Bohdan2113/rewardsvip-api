-- CreateEnum
CREATE TYPE "public"."OrderIncome" AS ENUM ('STORE', 'RAFFLE', 'CASE');

-- CreateEnum
CREATE TYPE "public"."StoreRarity" AS ENUM ('COMMON', 'UNCOMMON', 'RARE', 'EPIC', 'LEGENDARY', 'RELIC');

-- AlterTable
ALTER TABLE "public"."product-order" ADD COLUMN     "income" "public"."OrderIncome" NOT NULL DEFAULT 'STORE';

-- AlterTable
ALTER TABLE "public"."store_products" ADD COLUMN     "rarity" "public"."StoreRarity";
