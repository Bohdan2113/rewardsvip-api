-- AlterTable, add creator_id to live_streams_messages
ALTER TABLE "live_streams_messages"
ADD COLUMN IF NOT EXISTS "creator_id" UUID;

DELETE FROM "live_streams_messages";

ALTER TABLE "live_streams_messages"
ALTER COLUMN "creator_id"
SET
  NOT NULL;

-- CreateTable
CREATE TABLE IF NOT EXISTS "streamer_watch_points" (
  "id" UUID NOT NULL,
  "watch_points" DECIMAL(65, 30) NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "user_id" UUID NOT NULL,
  "streamer_id" UUID NOT NULL,
  CONSTRAINT "streamer_watch_points_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "watch_levels" (
  "level" INTEGER NOT NULL,
  "points" DECIMAL(65, 30) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "watch_levels_pkey" PRIMARY KEY ("level")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "streamer_watch_points:created_at:btree" ON "streamer_watch_points" ("created_at");

CREATE INDEX IF NOT EXISTS "streamer_watch_points:updated_at:btree" ON "streamer_watch_points" ("updated_at");

CREATE INDEX IF NOT EXISTS "streamer_watch_points:user_id:btree" ON "streamer_watch_points" ("user_id");

CREATE INDEX IF NOT EXISTS "streamer_watch_points:streamer_id:btree" ON "streamer_watch_points" ("streamer_id");

CREATE UNIQUE INDEX IF NOT EXISTS "streamer_watch_points_user_id_streamer_id_key" ON "streamer_watch_points" ("user_id", "streamer_id");

CREATE INDEX IF NOT EXISTS "watch_levels:created_at:btree" ON "watch_levels" ("created_at");

CREATE INDEX IF NOT EXISTS "watch_levels:updated_at:btree" ON "watch_levels" ("updated_at");

CREATE INDEX IF NOT EXISTS "watch_levels:points:btree" ON "watch_levels" ("points");

CREATE INDEX IF NOT EXISTS "live_streams_messages:creator_id:btree" ON "live_streams_messages" ("creator_id");

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'live_streams_messages_creator_id_fkey') THEN
        ALTER TABLE "live_streams_messages" ADD CONSTRAINT "live_streams_messages_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'streamer_watch_points_user_id_fkey') THEN
        ALTER TABLE "streamer_watch_points" ADD CONSTRAINT "streamer_watch_points_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'streamer_watch_points_streamer_id_fkey') THEN
        ALTER TABLE "streamer_watch_points" ADD CONSTRAINT "streamer_watch_points_streamer_id_fkey" FOREIGN KEY ("streamer_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;

INSERT INTO
  "streamer_watch_points" ("id", "user_id", "streamer_id", "watch_points")
SELECT
  gen_random_uuid (),
  w.user_id,
  ls.creator_id,
  COALESCE(SUM(w.points), 0)
FROM
  "live_streams_watches" w
  INNER JOIN "live_streams" ls ON ls.id = w.live_stream_id
GROUP BY
  w.user_id,
  ls.creator_id;
