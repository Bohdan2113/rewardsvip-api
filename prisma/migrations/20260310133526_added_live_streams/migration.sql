/*
  Warnings:

  - Added the required column `description` to the `live_streams` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "live_streams" ADD COLUMN     "description" TEXT NOT NULL;
