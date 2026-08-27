-- CreateEnum
CREATE TYPE "InventoryItemSource" AS ENUM ('RAFFLE', 'STORE', 'LOOTBOX');

-- AlterTable
ALTER TABLE "inventories_items" ADD COLUMN     "source" "InventoryItemSource" NOT NULL DEFAULT 'STORE';
