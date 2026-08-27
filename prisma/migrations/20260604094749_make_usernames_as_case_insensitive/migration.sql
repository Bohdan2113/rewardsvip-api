-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "citext";

-- AlterTable
ALTER TABLE "creators_settings"
ALTER COLUMN "site_slug"
SET
  DATA TYPE CITEXT;

-- AlterTable
ALTER TABLE "users"
ALTER COLUMN "username"
SET
  DATA TYPE CITEXT,
ALTER COLUMN "email"
SET
  DATA TYPE CITEXT;

-- AlterTable
ALTER TABLE "users_oauth_tokens"
ALTER COLUMN "account_id"
SET
  DATA TYPE CITEXT,
ALTER COLUMN "account_slug"
SET
  DATA TYPE CITEXT,
ALTER COLUMN "account_chat_id"
SET
  DATA TYPE CITEXT;
