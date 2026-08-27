-- CreateEnum
CREATE TYPE "UserApprove" AS ENUM ('APPROVED', 'REJECTED');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "is_approved" BOOLEAN NOT NULL DEFAULT false;
