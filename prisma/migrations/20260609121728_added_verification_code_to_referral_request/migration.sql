-- AlterTable
ALTER TABLE "subscriptions_referrals"
ADD COLUMN "verification_code" INTEGER;

UPDATE subscriptions_referrals SET verification_code = floor(random() * 900000 + 100000)::int WHERE verification_code IS NULL;

ALTER TABLE "subscriptions_referrals"
ALTER COLUMN "verification_code"
SET
  NOT NULL;
