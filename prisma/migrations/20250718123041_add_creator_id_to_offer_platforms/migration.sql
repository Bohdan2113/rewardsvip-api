-- AlterTable
ALTER TABLE "offer_platforms" ADD COLUMN     "creator_id" INTEGER;

-- CreateIndex
CREATE INDEX "offer_platforms:creator_id:asc_btree" ON "offer_platforms"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "offer_platforms:creator_id:desc_btree" ON "offer_platforms"("creator_id" DESC);

-- AddForeignKey
ALTER TABLE "offer_platforms" ADD CONSTRAINT "offer_platforms_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
