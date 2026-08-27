-- AlterTable
ALTER TABLE "store_products" ADD COLUMN     "category_id" INTEGER;

-- CreateTable
CREATE TABLE "store_category" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "store_id" INTEGER NOT NULL,

    CONSTRAINT "store_category_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "store_category:product_name:gin" ON "store_category" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "store_category:slug:gin" ON "store_category" USING GIN ("slug" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "store_category:slug:asc_btree" ON "store_category"("slug" ASC);

-- CreateIndex
CREATE INDEX "store_category:slug:desc_btree" ON "store_category"("slug" DESC);

-- CreateIndex
CREATE INDEX "store_category:created_at:asc_btree" ON "store_category"("created_at" ASC);

-- CreateIndex
CREATE INDEX "store_category:created_at:desc_btree" ON "store_category"("created_at" DESC);

-- CreateIndex
CREATE INDEX "store_category:updated_at:asc_btree" ON "store_category"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "store_category:updated_at:desc_btree" ON "store_category"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "store_category_store_id_slug_key" ON "store_category"("store_id", "slug");

-- AddForeignKey
ALTER TABLE "store_category" ADD CONSTRAINT "store_category_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_products" ADD CONSTRAINT "store_products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "store_category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
