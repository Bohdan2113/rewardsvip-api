-- AlterTable
ALTER TABLE "users_sessions"
ADD COLUMN "is_new" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "session_id" TEXT;
