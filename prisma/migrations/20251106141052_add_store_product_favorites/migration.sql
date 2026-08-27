-- CreateTable
CREATE TABLE "store_product_favorites" (
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "store_product_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "is_favorite" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "store_product_favorites_pkey" PRIMARY KEY ("store_product_id","user_id")
);

-- CreateIndex
CREATE INDEX "store_product_favorites:store_product_id:asc_btree" ON "store_product_favorites"("store_product_id" ASC);

-- CreateIndex
CREATE INDEX "store_product_favorites:store_product_id:desc_btree" ON "store_product_favorites"("store_product_id" DESC);

-- CreateIndex
CREATE INDEX "store_product_favorites:user_id:asc_btree" ON "store_product_favorites"("user_id" ASC);

-- CreateIndex
CREATE INDEX "store_product_favorites:user_id:desc_btree" ON "store_product_favorites"("user_id" DESC);

-- CreateIndex
CREATE INDEX "store_product_favorites:is_favorite:asc_btree" ON "store_product_favorites"("is_favorite" ASC);

-- CreateIndex
CREATE INDEX "store_product_favorites:is_favorite:desc_btree" ON "store_product_favorites"("is_favorite" DESC);

-- CreateIndex
CREATE INDEX "store_product_favorites:created_at:asc_btree" ON "store_product_favorites"("created_at" ASC);

-- CreateIndex
CREATE INDEX "store_product_favorites:created_at:desc_btree" ON "store_product_favorites"("created_at" DESC);

-- CreateIndex
CREATE INDEX "store_product_favorites:updated_at:asc_btree" ON "store_product_favorites"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "store_product_favorites:updated_at:desc_btree" ON "store_product_favorites"("updated_at" DESC);

-- AddForeignKey
ALTER TABLE "store_product_favorites" ADD CONSTRAINT "store_product_favorites_store_product_id_fkey" FOREIGN KEY ("store_product_id") REFERENCES "store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_product_favorites" ADD CONSTRAINT "store_product_favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
