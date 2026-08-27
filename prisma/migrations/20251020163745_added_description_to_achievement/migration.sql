/*
Warnings:

- Added the required column `description` to the `achievements` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "achievements"
ADD COLUMN "description" TEXT;

UPDATE "achievements"
SET
  "description" = "name";

ALTER TABLE "achievements"
ALTER COLUMN "description"
SET
  NOT NULL;
