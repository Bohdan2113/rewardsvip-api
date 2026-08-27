-- AlterTable
ALTER TABLE "users" ADD COLUMN     "is_casino_partner" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_kick_partner" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "is_twitch_partner" BOOLEAN NOT NULL DEFAULT false;
