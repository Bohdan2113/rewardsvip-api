/*
  Warnings:

  - The values [APPROVED] on the enum `ChallengeStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ChallengeStatus_new" AS ENUM ('PENDING', 'IN_PROCESS', 'CAN_REWARD', 'COMPLETED', 'FAILED');
ALTER TABLE "user_challenges" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "user_challenges" ALTER COLUMN "status" TYPE "ChallengeStatus_new" USING ("status"::text::"ChallengeStatus_new");
ALTER TYPE "ChallengeStatus" RENAME TO "ChallengeStatus_old";
ALTER TYPE "ChallengeStatus_new" RENAME TO "ChallengeStatus";
DROP TYPE "ChallengeStatus_old";
ALTER TABLE "user_challenges" ALTER COLUMN "status" SET DEFAULT 'IN_PROCESS';
COMMIT;
