/*
  Warnings:

  - You are about to drop the column `custom_domain_available` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "users" DROP COLUMN "custom_domain_available",
ADD COLUMN     "custom_domain_cfid" TEXT;
