-- AlterTable
ALTER TABLE "events"
ADD COLUMN "is_deleted" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "events:is_deleted:btree" ON "events" ("is_deleted");
