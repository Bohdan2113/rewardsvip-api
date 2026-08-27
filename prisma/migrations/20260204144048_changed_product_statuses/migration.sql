UPDATE "store_products" SET STATUS = 'ACTIVE';

-- AlterEnum
BEGIN;
CREATE TYPE "ProductStatus_new" AS ENUM ('ACTIVE', 'INCATIVE');
ALTER TABLE "public"."store_products" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "store_products" ALTER COLUMN "status" TYPE "ProductStatus_new" USING ("status"::text::"ProductStatus_new");
ALTER TYPE "ProductStatus" RENAME TO "ProductStatus_old";
ALTER TYPE "ProductStatus_new" RENAME TO "ProductStatus";
DROP TYPE "public"."ProductStatus_old";
ALTER TABLE "store_products" ALTER COLUMN "status" SET DEFAULT 'ACTIVE';
COMMIT;

-- AlterTable
ALTER TABLE "lootboxes" ALTER COLUMN "image_url" DROP NOT NULL;
