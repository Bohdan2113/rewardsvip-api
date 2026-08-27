-- AlterTable
ALTER TABLE "live_streams_watches" ADD COLUMN     "duration" INTEGER NOT NULL DEFAULT 1;


UPDATE "live_streams_watches"
SET "duration" = ("points" / 3.5)::INT;
