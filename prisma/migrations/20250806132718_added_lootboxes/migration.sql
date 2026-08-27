/*
  Warnings:

  - Added the required column `tag` to the `transactions` table without a default value. This is not possible if the table is not empty.

*/

DELETE FROM "transactions";

-- CreateEnum
CREATE TYPE "public"."TransactionTag" AS ENUM ('CHALLENGE', 'LOOTBOX', 'RAFFLE', 'STORE');

-- AlterTable
ALTER TABLE "public"."transactions" DROP COLUMN "tag",
ADD COLUMN     "tag" "public"."TransactionTag" NOT NULL;

-- CreateTable
CREATE TABLE "public"."lootbox_identities" (
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "is_last_version" BOOLEAN NOT NULL DEFAULT true,
    "lootbox_id" INTEGER NOT NULL,
    "lootbox_version" INTEGER NOT NULL DEFAULT 1,
    "lootbox_price" DECIMAL(65,30) NOT NULL DEFAULT 0.0,

    CONSTRAINT "lootbox_identities_pkey" PRIMARY KEY ("lootbox_id","lootbox_version")
);

-- CreateTable
CREATE TABLE "public"."lootbox_items" (
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "odds" DECIMAL(5,4) NOT NULL,
    "lootbox_version" INTEGER NOT NULL DEFAULT 1,
    "tickets_start" INTEGER NOT NULL,
    "tickets_end" INTEGER NOT NULL,
    "lootbox_id" INTEGER NOT NULL,
    "store_product_id" INTEGER NOT NULL,

    CONSTRAINT "lootbox_items_pkey" PRIMARY KEY ("lootbox_id","lootbox_version","store_product_id")
);

-- CreateTable
CREATE TABLE "public"."lootbox_open_histories" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ticketResult" INTEGER NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "user_id" INTEGER NOT NULL,
    "lootbox_id" INTEGER NOT NULL,
    "lootbox_version" INTEGER NOT NULL DEFAULT 1,
    "store_product_id" INTEGER NOT NULL,

    CONSTRAINT "lootbox_open_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."lootboxes" (
    "id" SERIAL NOT NULL,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "image_url" TEXT NOT NULL,
    "user_id" INTEGER NOT NULL,

    CONSTRAINT "lootboxes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "lootbox_identities:created_at:asc_btree" ON "public"."lootbox_identities"("created_at" ASC);

-- CreateIndex
CREATE INDEX "lootbox_identities:created_at:desc_btree" ON "public"."lootbox_identities"("created_at" DESC);

-- CreateIndex
CREATE INDEX "lootbox_identities:updated_at:asc_btree" ON "public"."lootbox_identities"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "lootbox_identities:updated_at:desc_btree" ON "public"."lootbox_identities"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "lootbox_identities:is_last_version:asc_btree" ON "public"."lootbox_identities"("is_last_version" ASC);

-- CreateIndex
CREATE INDEX "lootbox_identities:is_last_version:desc_btree" ON "public"."lootbox_identities"("is_last_version" DESC);

-- CreateIndex
CREATE INDEX "lootbox_identities:lootbox_id:asc_btree" ON "public"."lootbox_identities"("lootbox_id" ASC);

-- CreateIndex
CREATE INDEX "lootbox_identities:lootbox_id:desc_btree" ON "public"."lootbox_identities"("lootbox_id" DESC);

-- CreateIndex
CREATE INDEX "lootbox_identities:lootbox_version:asc_btree" ON "public"."lootbox_identities"("lootbox_version" ASC);

-- CreateIndex
CREATE INDEX "lootbox_identities:lootbox_version:desc_btree" ON "public"."lootbox_identities"("lootbox_version" DESC);

-- CreateIndex
CREATE INDEX "lootbox_identities:lootbox_price:asc_btree" ON "public"."lootbox_identities"("lootbox_price" ASC);

-- CreateIndex
CREATE INDEX "lootbox_identities:lootbox_price:desc_btree" ON "public"."lootbox_identities"("lootbox_price" DESC);

-- CreateIndex
CREATE INDEX "lootbox_items:lootbox_id_lootbox_version:asc_btree" ON "public"."lootbox_items"("lootbox_id", "lootbox_version");

-- CreateIndex
CREATE INDEX "lootbox_items:created_at:asc_btree" ON "public"."lootbox_items"("created_at" ASC);

-- CreateIndex
CREATE INDEX "lootbox_items:created_at:desc_btree" ON "public"."lootbox_items"("created_at" DESC);

-- CreateIndex
CREATE INDEX "lootbox_items:updated_at:asc_btree" ON "public"."lootbox_items"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "lootbox_items:updated_at:desc_btree" ON "public"."lootbox_items"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "lootbox_items:lootbox_id:asc_btree" ON "public"."lootbox_items"("lootbox_id" ASC);

-- CreateIndex
CREATE INDEX "lootbox_items:lootbox_id:desc_btree" ON "public"."lootbox_items"("lootbox_id" DESC);

-- CreateIndex
CREATE INDEX "lootbox_items:store_product_id:asc_btree" ON "public"."lootbox_items"("store_product_id" ASC);

-- CreateIndex
CREATE INDEX "lootbox_items:store_product_id:desc_btree" ON "public"."lootbox_items"("store_product_id" DESC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:created_at:asc_btree" ON "public"."lootbox_open_histories"("created_at" ASC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:created_at:desc_btree" ON "public"."lootbox_open_histories"("created_at" DESC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:updated_at:asc_btree" ON "public"."lootbox_open_histories"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:updated_at:desc_btree" ON "public"."lootbox_open_histories"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:product_price:asc_btree" ON "public"."lootbox_open_histories"("price" ASC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:product_price:desc_btree" ON "public"."lootbox_open_histories"("price" DESC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:user_id:asc_btree" ON "public"."lootbox_open_histories"("user_id" ASC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:user_id:desc_btree" ON "public"."lootbox_open_histories"("user_id" DESC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:lootbox_id:asc_btree" ON "public"."lootbox_open_histories"("lootbox_id" ASC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:lootbox_id:desc_btree" ON "public"."lootbox_open_histories"("lootbox_id" DESC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:lootbox_version:asc_btree" ON "public"."lootbox_open_histories"("lootbox_version" ASC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:lootbox_version:desc_btree" ON "public"."lootbox_open_histories"("lootbox_version" DESC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:store_product_id:asc_btree" ON "public"."lootbox_open_histories"("store_product_id" ASC);

-- CreateIndex
CREATE INDEX "lootbox_open_histories:store_product_id:desc_btree" ON "public"."lootbox_open_histories"("store_product_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "lootboxes_image_url_key" ON "public"."lootboxes"("image_url");

-- CreateIndex
CREATE INDEX "lootboxes:created_at:asc_btree" ON "public"."lootboxes"("created_at" ASC);

-- CreateIndex
CREATE INDEX "lootboxes:created_at:desc_btree" ON "public"."lootboxes"("created_at" DESC);

-- CreateIndex
CREATE INDEX "lootboxes:updated_at:asc_btree" ON "public"."lootboxes"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "lootboxes:updated_at:desc_btree" ON "public"."lootboxes"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "lootboxes:is_deleted:asc_btree" ON "public"."lootboxes"("is_deleted" ASC);

-- CreateIndex
CREATE INDEX "lootboxes:is_deleted:desc_btree" ON "public"."lootboxes"("is_deleted" DESC);

-- CreateIndex
CREATE INDEX "lootboxes:user_id:asc_btree" ON "public"."lootboxes"("user_id" ASC);

-- CreateIndex
CREATE INDEX "lootboxes:user_id:desc_btree" ON "public"."lootboxes"("user_id" DESC);

-- CreateIndex
CREATE INDEX "lootboxes:slug:asc_btree" ON "public"."lootboxes"("slug" ASC);

-- CreateIndex
CREATE INDEX "lootboxes:slug:desc_btree" ON "public"."lootboxes"("slug" DESC);

-- CreateIndex
CREATE INDEX "lootboxes:slug:gin" ON "public"."lootboxes" USING GIN ("slug" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "lootboxes:name:asc_btree" ON "public"."lootboxes"("name" ASC);

-- CreateIndex
CREATE INDEX "lootboxes:name:desc_btree" ON "public"."lootboxes"("name" DESC);

-- CreateIndex
CREATE INDEX "lootboxes:name:gin" ON "public"."lootboxes" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "store_products:status:asc_btree" ON "public"."store_products"("status" ASC);

-- CreateIndex
CREATE INDEX "store_products:status:desc_btree" ON "public"."store_products"("status" DESC);

-- CreateIndex
CREATE INDEX "store_products:slug:desc_btree" ON "public"."store_products"("slug" DESC);

-- AddForeignKey
ALTER TABLE "public"."lootbox_identities" ADD CONSTRAINT "lootbox_identities_lootbox_id_fkey" FOREIGN KEY ("lootbox_id") REFERENCES "public"."lootboxes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_items" ADD CONSTRAINT "lootbox_items_lootbox_id_fkey" FOREIGN KEY ("lootbox_id") REFERENCES "public"."lootboxes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_items" ADD CONSTRAINT "lootbox_items_store_product_id_fkey" FOREIGN KEY ("store_product_id") REFERENCES "public"."store_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_items" ADD CONSTRAINT "lootbox_items_lootbox_id_lootbox_version_fkey" FOREIGN KEY ("lootbox_id", "lootbox_version") REFERENCES "public"."lootbox_identities"("lootbox_id", "lootbox_version") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_store_product_id_fkey" FOREIGN KEY ("store_product_id") REFERENCES "public"."store_products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_lootbox_id_lootbox_version_fkey" FOREIGN KEY ("lootbox_id", "lootbox_version") REFERENCES "public"."lootbox_identities"("lootbox_id", "lootbox_version") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_lootbox_id_lootbox_version_store_pr_fkey" FOREIGN KEY ("lootbox_id", "lootbox_version", "store_product_id") REFERENCES "public"."lootbox_items"("lootbox_id", "lootbox_version", "store_product_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootboxes" ADD CONSTRAINT "lootboxes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "public"."store_products_product_name_store_id_idx" RENAME TO "store_products:product_id_store_id:asc_btree";

-- RenameIndex
ALTER INDEX "public"."store_products_slug_idx" RENAME TO "store_products:slug:asc_btree";
