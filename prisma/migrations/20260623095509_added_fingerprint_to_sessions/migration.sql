DELETE FROM "users_sessions";

ALTER TABLE "users_sessions"
ADD COLUMN "fingerprint" TEXT NOT NULL,
ADD COLUMN "group" UUID NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "users_sessions_user_id_fingerprint_key" ON "users_sessions" ("user_id", "fingerprint");

-- RenameForeignKey
ALTER TABLE "live_streams_messages" RENAME CONSTRAINT "live_streams_messages_sender_id_creator_i_fkey" TO "live_streams_messages_sender_id_creator_id_fkey";
