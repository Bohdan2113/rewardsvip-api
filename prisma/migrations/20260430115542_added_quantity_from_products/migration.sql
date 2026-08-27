BEGIN;

CREATE TYPE "ProductUsage_new" AS ENUM ('STORE');

ALTER TABLE "public"."store_products" ALTER COLUMN "usage" DROP DEFAULT;

ALTER TABLE "store_products"
  ALTER COLUMN "usage" TYPE "ProductUsage_new"[]
  USING (
    CASE
      WHEN 'STORE' = ANY("usage"::text[]) THEN ARRAY['STORE']::"ProductUsage_new"[]
      ELSE ARRAY[]::"ProductUsage_new"[]
    END
  );

ALTER TYPE "ProductUsage" RENAME TO "ProductUsage_old";
ALTER TYPE "ProductUsage_new" RENAME TO "ProductUsage";

DROP TYPE "public"."ProductUsage_old";

ALTER TABLE "store_products" ALTER COLUMN "usage" SET DEFAULT ARRAY[]::"ProductUsage"[];

ALTER TABLE "store_products" DROP COLUMN "quantity";

COMMIT;
