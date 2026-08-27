/*
  Warnings:

  - You are about to drop the column `platform_id` on the `offers_exclusive` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "offers_exclusive" DROP CONSTRAINT "offers_exclusive_platform_id_fkey";

-- DropIndex
DROP INDEX "offers_exclusive:platform_id:asc_btree";

-- DropIndex
DROP INDEX "offers_exclusive:platform_id:desc_btree";

-- AlterTable
ALTER TABLE "offers_exclusive" DROP COLUMN "platform_id";
