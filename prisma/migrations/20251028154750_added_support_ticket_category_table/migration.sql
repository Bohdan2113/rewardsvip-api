/*
  Warnings:

  - You are about to drop the column `rewards_tokens` on the `events` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "events" DROP COLUMN "rewards_tokens";

-- AlterTable
ALTER TABLE "support_tickets" ADD COLUMN     "category_id" INTEGER;

-- CreateTable
CREATE TABLE "support_ticket_categories" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "creator_id" INTEGER,

    CONSTRAINT "support_ticket_categories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "support_ticket_categories:name:gin" ON "support_ticket_categories" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "support_ticket_categories:created_at:asc_btree" ON "support_ticket_categories"("created_at" ASC);

-- CreateIndex
CREATE INDEX "support_ticket_categories:creator_id:asc_btree" ON "support_ticket_categories"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "support_ticket_categories:creator_id:desc_btree" ON "support_ticket_categories"("creator_id" DESC);

-- CreateIndex
CREATE INDEX "support_ticket_categories:created_at:desc_btree" ON "support_ticket_categories"("created_at" DESC);

-- CreateIndex
CREATE INDEX "support_ticket_categories:updated_at:asc_btree" ON "support_ticket_categories"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "support_ticket_categories:updated_at:desc_btree" ON "support_ticket_categories"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "support_ticket_categories_name_creator_id_key" ON "support_ticket_categories"("name", "creator_id");

-- AddForeignKey
ALTER TABLE "support_ticket_categories" ADD CONSTRAINT "support_ticket_categories_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "support_ticket_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;
