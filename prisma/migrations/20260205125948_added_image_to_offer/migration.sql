DELETE FROM "offers_exclusive";

-- AlterTable
ALTER TABLE "offers_exclusive"
ADD COLUMN "image_url" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "offers_exclusive_image_url_key" ON "offers_exclusive" ("image_url");
