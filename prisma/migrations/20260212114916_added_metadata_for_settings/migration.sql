/*
Warnings:

- The primary key for the `creators_settings` table will be changed. If it partially fails, the table could be left without primary key constraint.
- A unique constraint covering the columns `[user_id]` on the table `creators_settings` will be added. If there are existing duplicate values, this will fail.
- A unique constraint covering the columns `[metadata_id]` on the table `creators_settings` will be added. If there are existing duplicate values, this will fail.
- Added the required column `metadata_id` to the `creators_settings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "creators_settings"
DROP CONSTRAINT "creators_settings_pkey",
ADD COLUMN "id" SERIAL NOT NULL,
ADD COLUMN "metadata_id" INTEGER,
ADD CONSTRAINT "creators_settings_pkey" PRIMARY KEY ("id");

-- CreateTable
CREATE TABLE "creators_settings_metadata" (
  "id" SERIAL NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "favicon_url" TEXT,
  "apple_touch_icon_url" TEXT,
  "meta_title" TEXT,
  "title_separator" TEXT,
  "meta_description" TEXT,
  "og_image_url" TEXT,
  "keywords" TEXT,
  "canonical_url" TEXT,
  "robots_index" BOOLEAN NOT NULL DEFAULT true,
  CONSTRAINT "creators_settings_metadata_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "creators_settings_metadata:created_at:asc_btree" ON "creators_settings_metadata" ("created_at" ASC);

-- CreateIndex
CREATE INDEX "creators_settings_metadata:created_at:desc_btree" ON "creators_settings_metadata" ("created_at" DESC);

-- CreateIndex
CREATE INDEX "creators_settings_metadata:updated_at:asc_btree" ON "creators_settings_metadata" ("updated_at" ASC);

-- CreateIndex
CREATE INDEX "creators_settings_metadata:updated_at:desc_btree" ON "creators_settings_metadata" ("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "creators_settings_user_id_key" ON "creators_settings" ("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "creators_settings_metadata_id_key" ON "creators_settings" ("metadata_id");

-- AddForeignKey
ALTER TABLE "creators_settings" ADD CONSTRAINT "creators_settings_metadata_id_fkey" FOREIGN KEY ("metadata_id") REFERENCES "creators_settings_metadata" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

WITH
  inserted_metadata AS (
    INSERT INTO
      creators_settings_metadata (robots_index, created_at, updated_at)
    SELECT
      true,
      NOW (),
      NOW ()
    FROM
      creators_settings RETURNING id
  ),
  ranked_settings AS (
    SELECT
      id,
      ROW_NUMBER() OVER (
        ORDER BY
          id
      ) as rn
    FROM
      creators_settings
  ),
  ranked_metadata AS (
    SELECT
      id,
      ROW_NUMBER() OVER (
        ORDER BY
          id
      ) as rn
    FROM
      inserted_metadata
  )
UPDATE creators_settings
SET
  metadata_id = ranked_metadata.id
FROM
  ranked_settings
  JOIN ranked_metadata ON ranked_settings.rn = ranked_metadata.rn
WHERE
  creators_settings.id = ranked_settings.id;

ALTER TABLE "creators_settings"
ALTER COLUMN "metadata_id"
SET
  NOT NULL;
