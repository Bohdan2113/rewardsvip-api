/*
Warnings:

- You are about to drop the column `creator_comment` on the `product-order` table. All the data in the column will be lost.
- You are about to drop the column `recipient_comment` on the `product-order` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "product-order"
DROP COLUMN "creator_comment",
DROP COLUMN "recipient_comment",
ADD COLUMN "creator_private_comment" TEXT,
ADD COLUMN "creator_public_comment" TEXT,
ADD COLUMN "recipient_public_comment" TEXT;
