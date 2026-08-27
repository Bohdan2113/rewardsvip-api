DELETE FROM "store_raffles" WHERE "status" = 'DRAW';

-- AlterEnum
BEGIN;
CREATE TYPE "RaffleStatus_new" AS ENUM ('ACTIVE', 'PENDING', 'FINISHED');
ALTER TABLE "public"."store_raffles" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "store_raffles" ALTER COLUMN "status" TYPE "RaffleStatus_new" USING ("status"::text::"RaffleStatus_new");
ALTER TYPE "RaffleStatus" RENAME TO "RaffleStatus_old";
ALTER TYPE "RaffleStatus_new" RENAME TO "RaffleStatus";
DROP TYPE "public"."RaffleStatus_old";
ALTER TABLE "store_raffles" ALTER COLUMN "status" SET DEFAULT 'PENDING';
COMMIT;
