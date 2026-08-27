-- 1. Очищаем данные (чтобы не было конфликтов типов)
TRUNCATE TABLE "live_streams_messages", "live_streams_bans", "live_streams_watches", "notifications" CASCADE;
TRUNCATE TABLE "live_streams" CASCADE;

-- 2. Удаляем старые связи (через анонимный блок, чтобы не падало, если их нет)
DO $$
BEGIN
    ALTER TABLE "live_streams_bans" DROP CONSTRAINT IF EXISTS "live_streams_bans_live_stream_id_fkey";
    ALTER TABLE "live_streams_messages" DROP CONSTRAINT IF EXISTS "live_streams_messages_live_stream_id_fkey";
    ALTER TABLE "live_streams_watches" DROP CONSTRAINT IF EXISTS "live_streams_watches_live_stream_id_fkey";
    ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_live_stream_id_fkey";
EXCEPTION WHEN OTHERS THEN RAISE NOTICE 'Constraints already gone';
END $$;

-- 3. Удаляем старые колонки и PK
ALTER TABLE "live_streams" DROP CONSTRAINT IF EXISTS "live_streams_pkey";
ALTER TABLE "live_streams" DROP COLUMN IF EXISTS "id";

ALTER TABLE "live_streams_messages" DROP CONSTRAINT IF EXISTS "live_streams_messages_pkey";
ALTER TABLE "live_streams_messages" DROP COLUMN IF EXISTS "id";
ALTER TABLE "live_streams_messages" DROP COLUMN IF EXISTS "live_stream_id";

ALTER TABLE "live_streams_bans" DROP COLUMN IF EXISTS "live_stream_id";
ALTER TABLE "live_streams_watches" DROP COLUMN IF EXISTS "live_stream_id";
ALTER TABLE "notifications" DROP COLUMN IF EXISTS "live_stream_id";

-- 4. Создаем всё заново с типом UUID
ALTER TABLE "live_streams" ADD COLUMN "id" UUID PRIMARY KEY DEFAULT gen_random_uuid();

ALTER TABLE "live_streams_messages" ADD COLUMN "id" UUID PRIMARY KEY DEFAULT gen_random_uuid();
ALTER TABLE "live_streams_messages" ADD COLUMN "live_stream_id" UUID NOT NULL;

ALTER TABLE "live_streams_bans" ADD COLUMN "live_stream_id" UUID NOT NULL;
ALTER TABLE "live_streams_watches" ADD COLUMN "live_stream_id" UUID NOT NULL;
ALTER TABLE "notifications" ADD COLUMN "live_stream_id" UUID;

-- 5. Восстанавливаем индекс и внешние ключи
DROP INDEX IF EXISTS "live_streams_watches_live_stream_id_user_id_date_key";
CREATE UNIQUE INDEX "live_streams_watches_live_stream_id_user_id_date_key" ON "live_streams_watches"("live_stream_id", "user_id", "date");

ALTER TABLE "live_streams_bans" ADD CONSTRAINT "live_streams_bans_live_stream_id_fkey" FOREIGN KEY ("live_stream_id") REFERENCES "live_streams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "live_streams_messages" ADD CONSTRAINT "live_streams_messages_live_stream_id_fkey" FOREIGN KEY ("live_stream_id") REFERENCES "live_streams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "live_streams_watches" ADD CONSTRAINT "live_streams_watches_live_stream_id_fkey" FOREIGN KEY ("live_stream_id") REFERENCES "live_streams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_live_stream_id_fkey" FOREIGN KEY ("live_stream_id") REFERENCES "live_streams"("id") ON DELETE CASCADE ON UPDATE CASCADE;
