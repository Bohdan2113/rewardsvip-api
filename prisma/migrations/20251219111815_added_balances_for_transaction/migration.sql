-- AlterTable
ALTER TABLE "transactions"
ADD COLUMN "after_balance" DECIMAL(65, 30) NOT NULL DEFAULT 0,
ADD COLUMN "before_balance" DECIMAL(65, 30) NOT NULL DEFAULT 0;
