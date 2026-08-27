/*
  Warnings:

  - A unique constraint covering the columns `[default]` on the table `support_ticket_categories` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "SupportTicketCategoryDefault" AS ENUM ('SUPPORT', 'REWARD');

-- AlterTable
ALTER TABLE "support_ticket_categories" ADD COLUMN     "default" "SupportTicketCategoryDefault";

-- CreateIndex
CREATE UNIQUE INDEX "support_ticket_categories_default_key" ON "support_ticket_categories"("default");
