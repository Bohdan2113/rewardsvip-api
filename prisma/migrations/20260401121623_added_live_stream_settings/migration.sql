-- CreateTable
CREATE TABLE "live_streams_settings" (
  "id" SERIAL NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "creator_id" INTEGER NOT NULL,
  "title" TEXT,
  "is_unified_chat" BOOLEAN NOT NULL DEFAULT true,
  "is_auto_earning" BOOLEAN NOT NULL DEFAULT true,
  "is_rewards_overlay" BOOLEAN NOT NULL DEFAULT true,
  "first_banner_link_url" TEXT,
  "first_banner_image_url" TEXT,
  "second_banner_link_url" TEXT,
  "second_banner_image_url" TEXT,
  CONSTRAINT "live_streams_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "live_streams_settings_creator_id_key" ON "live_streams_settings" ("creator_id");

-- CreateIndex
CREATE INDEX "live_streams_settings:created_at:asc_btree" ON "live_streams_settings" ("created_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_settings:created_at:desc_btree" ON "live_streams_settings" ("created_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_settings:updated_at:asc_btree" ON "live_streams_settings" ("updated_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_settings:updated_at:desc_btree" ON "live_streams_settings" ("updated_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_settings:creator_id:asc_btree" ON "live_streams_settings" ("creator_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_settings:creator_id:desc_btree" ON "live_streams_settings" ("creator_id" DESC);

-- AddForeignKey
ALTER TABLE "live_streams_settings" ADD CONSTRAINT "live_streams_settings_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams" ADD CONSTRAINT "live_streams_settings_pkey" FOREIGN KEY ("creator_id") REFERENCES "live_streams_settings" ("creator_id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO
  "live_streams_settings" ("creator_id")
SELECT
  "id"
FROM
  "users";
