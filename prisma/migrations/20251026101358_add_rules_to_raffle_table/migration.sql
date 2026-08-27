-- AlterTable
ALTER TABLE "store_raffles" ADD COLUMN     "rules" TEXT[] DEFAULT ARRAY[]::TEXT[];
