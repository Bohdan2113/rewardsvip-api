/*
  Warnings:

  - A unique constraint covering the columns `[default]` on the table `casino_providers_categories` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "CasinoProviderCategoryDefault" AS ENUM ('ALL', 'POKER', 'SLOTS', 'CASES');

-- AlterTable
ALTER TABLE "casino_providers_categories" ADD COLUMN     "default" "CasinoProviderCategoryDefault";

-- CreateIndex
CREATE UNIQUE INDEX "casino_providers_categories_default_key" ON "casino_providers_categories"("default");
