/*
  Warnings:

  - A unique constraint covering the columns `[default]` on the table `store_category` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "StoreCategoryDefault" AS ENUM ('CAPS', 'CLOTHES', 'PROMOCODES');

-- AlterTable
ALTER TABLE "store_category" ADD COLUMN     "default" "StoreCategoryDefault",
ALTER COLUMN "store_id" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "store_category_default_key" ON "store_category"("default");
