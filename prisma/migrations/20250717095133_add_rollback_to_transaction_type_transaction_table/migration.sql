-- AlterEnum
ALTER TYPE "TransactionType" ADD VALUE 'ROLLBACK';

ALTER TABLE "public"."wallets" ADD CONSTRAINT "balance_check" CHECK ("balance" >= 0);
