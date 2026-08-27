/*
  Warnings:

  - You are about to drop the column `subscribers_count` on the `live_streams` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[key]` on the table `live_streams` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `key` to the `live_streams` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "live_streams" DROP COLUMN "subscribers_count",
ADD COLUMN     "key" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "live_streams_key_key" ON "live_streams"("key");
