-- CreateEnum
CREATE TYPE "SupportTicketMessageRole" AS ENUM ('INITIATOR', 'RESPONDER');

-- AlterTable
ALTER TABLE "support_tickets_messages"
ADD COLUMN "role" "SupportTicketMessageRole" NOT NULL DEFAULT 'INITIATOR';

ALTER TABLE "support_tickets_messages"
ALTER COLUMN "role"
DROP DEFAULT;

UPDATE "support_tickets_messages" AS m
SET
  "role" = 'RESPONDER'
FROM
  "support_tickets" AS t
WHERE
  m."ticket_id" = t."id"
  AND m."sender_id" != t."user_id";
