-- AlterTable
ALTER TABLE "inventories_items" ADD COLUMN     "store_raffle_id" INTEGER;

-- CreateIndex
CREATE INDEX "inventories_items:store_raffle_id:asc_btree" ON "inventories_items"("store_raffle_id" ASC);

-- CreateIndex
CREATE INDEX "inventories_items:store_raffle_id:desc_btree" ON "inventories_items"("store_raffle_id" DESC);

-- AddForeignKey
ALTER TABLE "inventories_items" ADD CONSTRAINT "inventories_items_store_raffle_id_fkey" FOREIGN KEY ("store_raffle_id") REFERENCES "store_raffles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
