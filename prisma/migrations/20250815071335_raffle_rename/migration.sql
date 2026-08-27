/*
  Warnings:

  - You are about to drop the column `product_image` on the `store_raffles` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."store_raffles" DROP COLUMN "product_image",
ADD COLUMN     "raffle_image" TEXT;
