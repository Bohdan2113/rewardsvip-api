-- AlterEnum
ALTER TYPE "AdminPermission" ADD VALUE 'CASINOS_MANAGEMENT';

-- CreateTable
CREATE TABLE "casino_providers_categories" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT NOT NULL,
    "image_url" TEXT NOT NULL,

    CONSTRAINT "casino_providers_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "casino_providers_to_categories" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "provider_id" INTEGER NOT NULL,
    "category_id" INTEGER NOT NULL,

    CONSTRAINT "casino_providers_to_categories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "casino_providers_categories_name_key" ON "casino_providers_categories"("name");

-- CreateIndex
CREATE INDEX "casino_providers_categories:created_at:asc_btree" ON "casino_providers_categories"("created_at" ASC);

-- CreateIndex
CREATE INDEX "casino_providers_categories:created_at:desc_btree" ON "casino_providers_categories"("created_at" DESC);

-- CreateIndex
CREATE INDEX "casino_providers_categories:updated_at:asc_btree" ON "casino_providers_categories"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "casino_providers_categories:updated_at:desc_btree" ON "casino_providers_categories"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "casino_providers_categories:name:gin" ON "casino_providers_categories" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "casino_providers_to_categories:created_at:asc_btree" ON "casino_providers_to_categories"("created_at" ASC);

-- CreateIndex
CREATE INDEX "casino_providers_to_categories:created_at:desc_btree" ON "casino_providers_to_categories"("created_at" DESC);

-- CreateIndex
CREATE INDEX "casino_providers_to_categories:updated_at:asc_btree" ON "casino_providers_to_categories"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "casino_providers_to_categories:updated_at:desc_btree" ON "casino_providers_to_categories"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "casino_providers_to_categories:provider_id:asc_btree" ON "casino_providers_to_categories"("provider_id" ASC);

-- CreateIndex
CREATE INDEX "casino_providers_to_categories:provider_id:desc_btree" ON "casino_providers_to_categories"("provider_id" DESC);

-- CreateIndex
CREATE INDEX "casino_providers_to_categories:category_id:asc_btree" ON "casino_providers_to_categories"("category_id" ASC);

-- CreateIndex
CREATE INDEX "casino_providers_to_categories:category_id:desc_btree" ON "casino_providers_to_categories"("category_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "casino_providers_to_categories_provider_id_category_id_key" ON "casino_providers_to_categories"("provider_id", "category_id");

-- AddForeignKey
ALTER TABLE "casino_providers_to_categories" ADD CONSTRAINT "casino_providers_to_categories_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "casino_providers_to_categories" ADD CONSTRAINT "casino_providers_to_categories_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "casino_providers_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
