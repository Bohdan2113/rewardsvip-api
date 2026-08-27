-- DropIndex
DROP INDEX IF EXISTS "users_casino_connections_user_id_provider_id_key";

-- AlterTable
ALTER TABLE "users_casino_connections"
ALTER COLUMN "refferal_code"
SET
  DATA TYPE CITEXT;

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "users_casino_connections_provider_id_user_id_key" ON "users_casino_connections" ("provider_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "users_casino_connections_provider_id_refferal_code_key" ON "users_casino_connections" ("provider_id", "refferal_code");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "users_casino_connections_provider_id_api_uid_api_token_key" ON "users_casino_connections" ("provider_id", "api_uid", "api_token");
