/*
  Warnings:

  - You are about to drop the `subscriptions_notes` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `user-achievements` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterEnum
ALTER TYPE "public"."StaffPermission" ADD VALUE 'WALLETS_MANAGEMENT';

-- AlterEnum
ALTER TYPE "public"."TransactionTag" ADD VALUE 'ADMIN';

-- DropForeignKey
ALTER TABLE "public"."subscriptions_notes" DROP CONSTRAINT "subscriptions_notes_subscription_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."user-achievements" DROP CONSTRAINT "user-achievements_subscriber_to_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."user-achievements" DROP CONSTRAINT "user-achievements_user_id_fkey";

-- AlterTable
ALTER TABLE "public"."transactions" ADD COLUMN     "reason" TEXT;

-- DropTable
DROP TABLE "public"."subscriptions_notes";

-- DropTable
DROP TABLE "public"."user-achievements";

-- CreateTable
CREATE TABLE "public"."user_achievements" (
    "id" SERIAL NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" INTEGER NOT NULL,
    "subscriber_to_id" INTEGER NOT NULL,

    CONSTRAINT "user_achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."users_notes" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "note" TEXT NOT NULL,
    "tags" TEXT[],
    "user_id" INTEGER NOT NULL,
    "subscription_id" INTEGER,

    CONSTRAINT "users_notes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user-achievements:subscriber_id:asc_btree" ON "public"."user_achievements"("user_id" ASC);

-- CreateIndex
CREATE INDEX "user-achievements:subscriber_id:desc_btree" ON "public"."user_achievements"("user_id" DESC);

-- CreateIndex
CREATE INDEX "user-achievements:subscriber_to_id:asc_btree" ON "public"."user_achievements"("subscriber_to_id" ASC);

-- CreateIndex
CREATE INDEX "user-achievements:subscriber_to_id:desc_btree" ON "public"."user_achievements"("subscriber_to_id" DESC);

-- CreateIndex
CREATE INDEX "user-achievements:created_at:asc_btree" ON "public"."user_achievements"("created_at" ASC);

-- CreateIndex
CREATE INDEX "user-achievements:created_at:desc_btree" ON "public"."user_achievements"("created_at" DESC);

-- CreateIndex
CREATE INDEX "user-achievements:updated_at:asc_btree" ON "public"."user_achievements"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "user-achievements:updated_at:desc_btree" ON "public"."user_achievements"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "user_achievements_user_id_subscriber_to_id_key" ON "public"."user_achievements"("user_id", "subscriber_to_id");

-- CreateIndex
CREATE INDEX "users_notes:subscription_id:asc_btree" ON "public"."users_notes"("subscription_id" ASC);

-- CreateIndex
CREATE INDEX "users_notes:subscription_id:desc_btree" ON "public"."users_notes"("subscription_id" DESC);

-- CreateIndex
CREATE INDEX "users_notes:created_at:asc_btree" ON "public"."users_notes"("created_at" ASC);

-- CreateIndex
CREATE INDEX "users_notes:created_at:desc_btree" ON "public"."users_notes"("created_at" DESC);

-- CreateIndex
CREATE INDEX "users_notes:updated_at:asc_btree" ON "public"."users_notes"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "users_notes:updated_at:desc_btree" ON "public"."users_notes"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "users_notes:note:gin" ON "public"."users_notes" USING GIN ("note" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "users_notes:tags:gin" ON "public"."users_notes" USING GIN ("tags" array_ops);

-- AddForeignKey
ALTER TABLE "public"."user_achievements" ADD CONSTRAINT "user_achievements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."achievements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."user_achievements" ADD CONSTRAINT "user_achievements_subscriber_to_id_fkey" FOREIGN KEY ("subscriber_to_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."users_notes" ADD CONSTRAINT "users_notes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."users_notes" ADD CONSTRAINT "users_notes_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "public"."subscriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
