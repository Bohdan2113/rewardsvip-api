/*
  Warnings:

  - You are about to drop the `events_members` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "events_members" DROP CONSTRAINT "events_members_event_id_fkey";

-- DropForeignKey
ALTER TABLE "events_members" DROP CONSTRAINT "events_members_user_id_fkey";

-- DropTable
DROP TABLE "events_members";
