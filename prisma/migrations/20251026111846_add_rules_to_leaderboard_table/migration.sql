-- AlterTable
ALTER TABLE "leaderboards" ADD COLUMN     "rules" TEXT[] DEFAULT ARRAY[]::TEXT[];
