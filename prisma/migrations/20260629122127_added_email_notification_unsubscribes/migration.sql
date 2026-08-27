/*
Warnings:

- A unique constraint covering the columns `[username]` on the table `users` will be added. If there are existing duplicate values, this will fail.
- A unique constraint covering the columns `[email]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "NotificationEmailedType" AS ENUM (
  'SYS_NEW_LOGIN',
  'SYS_2FA_ENABLED',
  'SYS_2FA_DISABLED',
  'SYS_PASSWORD_CHANGED',
  'RAFFLE_WON',
  'LEADERBOARD_PLACEMENT',
  'STORE_PURCHASE_CONFIRMED',
  'SUPPORT_TICKET_NEW',
  'SUPPORT_TICKET_ASSIGNED',
  'LIVE_STREAM_STARTED',
  'CREATOR_REF_CANDIDATE_ACCEPTED',
  'CHALLENGE_WAGER_CAN_REWARD',
  'CHALLENGE_CAN_REWARD'
);

-- DropIndex
DROP INDEX IF EXISTS "users_email_key";

-- DropIndex
DROP INDEX IF EXISTS "users_username_key";

-- CreateTable
CREATE TABLE "notifications_unsubscribes" (
  "id" UUID NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "type" "NotificationEmailedType" NOT NULL,
  "user_id" UUID NOT NULL,
  CONSTRAINT "notifications_unsubscribes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "notifications_unsubscribes:user_id:btree" ON "notifications_unsubscribes" ("user_id");

-- CreateIndex
CREATE INDEX "notifications_unsubscribes:type:btree" ON "notifications_unsubscribes" ("type");

-- CreateIndex
CREATE INDEX "notifications_unsubscribes:created_at:btree" ON "notifications_unsubscribes" ("created_at");

-- CreateIndex
CREATE INDEX "notifications_unsubscribes:updated_at:btree" ON "notifications_unsubscribes" ("updated_at");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "notifications_unsubscribes_type_user_id_key" ON "notifications_unsubscribes" ("type", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "users_username_key" ON "users" ("username")
WHERE
  (is_deleted = 'false');

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users" ("email")
WHERE
  (is_deleted = 'false');

-- AddForeignKey
ALTER TABLE "notifications_unsubscribes" ADD CONSTRAINT "notifications_unsubscribes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE;
