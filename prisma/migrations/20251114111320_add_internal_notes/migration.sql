-- AlterEnum
ALTER TYPE "SupportTicketStatus" ADD VALUE 'REOPENED';

-- AlterTable
ALTER TABLE "support_tickets" ADD COLUMN     "internal_notes" TEXT[] DEFAULT ARRAY[]::TEXT[];
