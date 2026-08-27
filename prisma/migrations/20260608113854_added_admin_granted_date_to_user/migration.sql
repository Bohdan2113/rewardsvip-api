-- AlterTable
ALTER TABLE "users"
ADD COLUMN "admin_granted_at" TIMESTAMP(3);

UPDATE "users"
SET
  "admin_granted_at" = NOW ()
WHERE
  'ADMIN' = ANY ("roles");
