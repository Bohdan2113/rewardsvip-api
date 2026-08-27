-- CreateEnum
CREATE TYPE "public"."NotificationsType" AS ENUM ('STREAM_ONLINE', 'CHALLENGE_COMPLETE', 'CHALLENGE_DECLINE', 'CHALLENGE_CAN_REWARD', 'ORDER', 'TEXT');

-- CreateEnum
CREATE TYPE "public"."NotificationsStatus" AS ENUM ('NEW', 'READ');

-- CreateTable
CREATE TABLE "public"."notifications" (
    "id" SERIAL NOT NULL,
    "type" "public"."NotificationsType" NOT NULL,
    "message" TEXT,
    "provider" "public"."ProviderEnum",
    "status" "public"."NotificationsStatus" NOT NULL DEFAULT 'NEW',
    "user_id" INTEGER NOT NULL,
    "creator_id" INTEGER,
    "order_id" TEXT,
    "challenge_progress_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "notifications_order_id_key" ON "public"."notifications"("order_id");

-- CreateIndex
CREATE INDEX "notifications:type:asc_btree" ON "public"."notifications"("type" ASC);

-- CreateIndex
CREATE INDEX "notifications:type:desc_btree" ON "public"."notifications"("type" DESC);

-- CreateIndex
CREATE INDEX "notifications:createdAt:asc_btree" ON "public"."notifications"("created_at" ASC);

-- CreateIndex
CREATE INDEX "notifications:createdAt:desc_btree" ON "public"."notifications"("created_at" DESC);

-- CreateIndex
CREATE INDEX "notifications:updatedAt:asc_btree" ON "public"."notifications"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "notifications:updatedAt:desc_btree" ON "public"."notifications"("updated_at" DESC);

-- AddForeignKey
ALTER TABLE "public"."notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notifications" ADD CONSTRAINT "notifications_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notifications" ADD CONSTRAINT "notifications_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."product-order"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notifications" ADD CONSTRAINT "notifications_challenge_progress_id_fkey" FOREIGN KEY ("challenge_progress_id") REFERENCES "public"."user_challenges"("id") ON DELETE SET NULL ON UPDATE CASCADE;
