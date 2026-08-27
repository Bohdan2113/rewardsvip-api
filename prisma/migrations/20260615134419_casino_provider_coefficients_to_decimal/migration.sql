/*
  Warnings:

  - You are about to alter the column `experience_coefficient` on the `casino_providers` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(6,4)`.
  - You are about to alter the column `wager_coefficient` on the `casino_providers` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(6,4)`.

*/
-- AlterTable
ALTER TABLE "casino_providers" ALTER COLUMN "experience_coefficient" SET DATA TYPE DECIMAL(6,4),
ALTER COLUMN "wager_coefficient" SET DATA TYPE DECIMAL(6,4);
