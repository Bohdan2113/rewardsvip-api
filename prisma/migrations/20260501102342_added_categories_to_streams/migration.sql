-- CreateEnum
CREATE TYPE "LiveStreamCategory" AS ENUM ('SLOTS', 'CASES');

-- AlterTable
ALTER TABLE "live_streams_settings" ADD COLUMN     "categories" "LiveStreamCategory"[] DEFAULT ARRAY['SLOTS', 'CASES']::"LiveStreamCategory"[];

-- CreateIndex
CREATE INDEX "live_streams_settings:categories:gin" ON "live_streams_settings" USING GIN ("categories" array_ops);
