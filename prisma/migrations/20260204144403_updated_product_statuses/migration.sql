/*
  Warnings:

  - The values [INCATIVE] on the enum `ProductStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ProductStatus_new" AS ENUM ('ACTIVE', 'INACTIVE');
ALTER TABLE "public"."store_products" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "store_products" ALTER COLUMN "status" TYPE "ProductStatus_new" USING ("status"::text::"ProductStatus_new");
ALTER TYPE "ProductStatus" RENAME TO "ProductStatus_old";
ALTER TYPE "ProductStatus_new" RENAME TO "ProductStatus";
DROP TYPE "public"."ProductStatus_old";
ALTER TABLE "store_products" ALTER COLUMN "status" SET DEFAULT 'ACTIVE';
COMMIT;
