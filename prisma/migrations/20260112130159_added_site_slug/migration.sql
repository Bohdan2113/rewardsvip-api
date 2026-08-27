-- AlterTable
ALTER TABLE "creators_settings"
ADD COLUMN "site_slug" TEXT;

UPDATE creators_settings
SET
  site_slug = gen_random_uuid ();

ALTER TABLE "creators_settings"
ALTER COLUMN "site_slug"
SET
  NOT NULL;
