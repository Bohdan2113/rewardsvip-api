-- CreateEnum
CREATE TYPE "UserChallengeProgressPaymentStatus" AS ENUM ('PENDING', 'DECLINED', 'COMPLETED');

-- AlterTable (Add new column)
ALTER TABLE "user_challenges"
ADD COLUMN "status_payment" "UserChallengeProgressPaymentStatus" NOT NULL DEFAULT 'PENDING';

-- Migrate is_bonus_released values to status_payment
UPDATE "user_challenges"
SET
  "status_payment" = 'COMPLETED'
WHERE
  "is_bonus_released" = true;

-- AlterTable (Drop old column)
ALTER TABLE "user_challenges"
DROP COLUMN "is_bonus_released";

-- Replace indexes that were created with the wrong sort order by mistake
DROP INDEX IF EXISTS "user_challenges:wallet_id:desc_btree";

CREATE INDEX "user_challenges:wallet_id:desc_btree" ON "user_challenges" ("wallet_id" DESC);

DROP INDEX IF EXISTS "user_challenges:status:desc_btree";

CREATE INDEX "user_challenges:status:desc_btree" ON "user_challenges" ("status" DESC);

-- CreateIndex
CREATE INDEX "user_challenges:status_payment:asc_btree" ON "user_challenges" ("status_payment" ASC);

-- CreateIndex
CREATE INDEX "user_challenges:status_payment:desc_btree" ON "user_challenges" ("status_payment" DESC);
