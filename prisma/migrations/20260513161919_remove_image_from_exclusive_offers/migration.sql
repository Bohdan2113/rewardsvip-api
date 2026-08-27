/*
  Warnings:

  - You are about to drop the column `image_url` on the `offers_exclusive` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "offers_exclusive_image_url_key";

-- AlterTable
ALTER TABLE "offers_exclusive" DROP COLUMN "image_url";
