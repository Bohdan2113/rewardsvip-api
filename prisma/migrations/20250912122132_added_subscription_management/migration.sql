-- AlterTable
ALTER TABLE "public"."subscriptions" ADD COLUMN     "leaderboards_excluded" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "public"."support_tickets_messages" ADD COLUMN     "is_read" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "public"."subscriptions_notes" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "note" TEXT NOT NULL,
    "tags" TEXT[],
    "subscription_id" INTEGER NOT NULL,

    CONSTRAINT "subscriptions_notes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "subscriptions_notes:subscription_id:asc_btree" ON "public"."subscriptions_notes"("subscription_id" ASC);

-- CreateIndex
CREATE INDEX "subscriptions_notes:subscription_id:desc_btree" ON "public"."subscriptions_notes"("subscription_id" DESC);

-- CreateIndex
CREATE INDEX "subscriptions_notes:created_at:asc_btree" ON "public"."subscriptions_notes"("created_at" ASC);

-- CreateIndex
CREATE INDEX "subscriptions_notes:created_at:desc_btree" ON "public"."subscriptions_notes"("created_at" DESC);

-- CreateIndex
CREATE INDEX "subscriptions_notes:updated_at:asc_btree" ON "public"."subscriptions_notes"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "subscriptions_notes:updated_at:desc_btree" ON "public"."subscriptions_notes"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "subscriptions_notes:note:gin" ON "public"."subscriptions_notes" USING GIN ("note" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "subscriptions_notes:tags:gin" ON "public"."subscriptions_notes" USING GIN ("tags" array_ops);

-- CreateIndex
CREATE INDEX "support_tickets_messages:is_read:asc_btree" ON "public"."support_tickets_messages"("is_read" ASC);

-- CreateIndex
CREATE INDEX "support_tickets_messages:is_read:desc_btree" ON "public"."support_tickets_messages"("is_read" DESC);

-- AddForeignKey
ALTER TABLE "public"."subscriptions_notes" ADD CONSTRAINT "subscriptions_notes_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "public"."subscriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
