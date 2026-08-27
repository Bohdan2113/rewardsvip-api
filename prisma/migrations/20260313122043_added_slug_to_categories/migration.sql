DELETE FROM "casino_providers_categories";

ALTER TABLE "casino_providers_categories"
ADD COLUMN "slug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "casino_providers_categories_slug_key" ON "casino_providers_categories" ("slug");
