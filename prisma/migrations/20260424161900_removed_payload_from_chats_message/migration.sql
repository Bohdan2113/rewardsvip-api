/*
  Warnings:

  - You are about to drop the column `payload` on the `live_streams_messages` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "live_streams_messages" DROP COLUMN "payload";
