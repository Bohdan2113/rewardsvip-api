-- CreateEnum
CREATE TYPE "public"."LootboxMark" AS ENUM ('FEATURED', 'POPULAR', 'NEW');

-- AlterTable
ALTER TABLE "public"."lootbox_identities" ALTER COLUMN "lootbox_price" DROP DEFAULT;

-- AlterTable
ALTER TABLE "public"."lootboxes" ADD COLUMN     "mark" "public"."LootboxMark" NOT NULL DEFAULT 'NEW';

-- CreateTable
CREATE TABLE "public"."lootboxes_favorites" (
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lootbox_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "is_favorite" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "lootboxes_favorites_pkey" PRIMARY KEY ("lootbox_id","user_id")
);

-- CreateIndex
CREATE INDEX "lootboxes_statistics:created_at:asc_btree" ON "public"."lootboxes_favorites"("created_at" ASC);

-- CreateIndex
CREATE INDEX "lootboxes_statistics:created_at:desc_btree" ON "public"."lootboxes_favorites"("created_at" DESC);

-- CreateIndex
CREATE INDEX "lootboxes_statistics:updated_at:asc_btree" ON "public"."lootboxes_favorites"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "lootboxes_statistics:updated_at:desc_btree" ON "public"."lootboxes_favorites"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "lootboxes_statistics:user_id:asc_btree" ON "public"."lootboxes_favorites"("user_id" ASC);

-- CreateIndex
CREATE INDEX "lootboxes_statistics:user_id:desc_btree" ON "public"."lootboxes_favorites"("user_id" DESC);

-- CreateIndex
CREATE INDEX "lootboxes_statistics:is_favorite:asc_btree" ON "public"."lootboxes_favorites"("is_favorite" ASC);

-- CreateIndex
CREATE INDEX "lootboxes:mark:asc_btree" ON "public"."lootboxes"("mark" ASC);

-- CreateIndex
CREATE INDEX "lootboxes:mark:desc_btree" ON "public"."lootboxes"("mark" DESC);

-- AddForeignKey
ALTER TABLE "public"."lootboxes_favorites" ADD CONSTRAINT "lootboxes_favorites_lootbox_id_fkey" FOREIGN KEY ("lootbox_id") REFERENCES "public"."lootboxes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootboxes_favorites" ADD CONSTRAINT "lootboxes_favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
