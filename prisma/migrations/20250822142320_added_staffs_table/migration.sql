-- CreateEnum
CREATE TYPE "public"."StaffPermission" AS ENUM ('LEADERBOARDS_MENEGEMENT', 'CHALLENGES_MANAGEMENT', 'LOOTBOXES_MANAGEMENT', 'SETTINGS_MANAGEMENT', 'RAFFLES_MANAGEMENT', 'REWARDS_MANAGEMENT', 'TICKETS_MANAGEMENT', 'STORES_MANAGEMENT', 'EVENTS_MANAGEMENT', 'OFFERS_MANAGEMENT', 'STAFFS_MANAGEMENT', 'USERS_MANAGEMENT');

-- CreateEnum
CREATE TYPE "public"."StaffStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- AlterTable
ALTER TABLE "public"."support_tickets" ADD COLUMN     "assigned_staff_id" INTEGER;

-- CreateTable
CREATE TABLE "public"."staffs" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "permissions" "public"."StaffPermission"[] DEFAULT ARRAY[]::"public"."StaffPermission"[],
    "status" "public"."StaffStatus" NOT NULL DEFAULT 'ACTIVE',
    "creator_id" INTEGER NOT NULL,
    "member_id" INTEGER NOT NULL,

    CONSTRAINT "staffs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "staffs:creator_id:asc_btree" ON "public"."staffs"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "staffs:creator_id:desc_btree" ON "public"."staffs"("creator_id" DESC);

-- CreateIndex
CREATE INDEX "staffs:member_id:asc_btree" ON "public"."staffs"("member_id" ASC);

-- CreateIndex
CREATE INDEX "staffs:member_id:desc_btree" ON "public"."staffs"("member_id" DESC);

-- CreateIndex
CREATE INDEX "staffs:created_at:asc_btree" ON "public"."staffs"("created_at" ASC);

-- CreateIndex
CREATE INDEX "staffs:created_at:desc_btree" ON "public"."staffs"("created_at" DESC);

-- CreateIndex
CREATE INDEX "staffs:updated_at:asc_btree" ON "public"."staffs"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "staffs:updated_at:desc_btree" ON "public"."staffs"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "staffs_creator_id_member_id_key" ON "public"."staffs"("creator_id", "member_id");

-- AddForeignKey
ALTER TABLE "public"."staffs" ADD CONSTRAINT "staffs_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."staffs" ADD CONSTRAINT "staffs_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."support_tickets" ADD CONSTRAINT "support_tickets_assigned_staff_id_fkey" FOREIGN KEY ("assigned_staff_id") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
