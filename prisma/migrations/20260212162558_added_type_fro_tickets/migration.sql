/*
Warnings:

- Added the required column `type` to the `support_tickets` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "SupportTicketType" AS ENUM ('GLOBAL', 'CREATOR');

-- AlterTable
ALTER TABLE "support_tickets"
ADD COLUMN "type" "SupportTicketType";

-- CreateIndex
CREATE INDEX "support_tickets:type:asc_btree" ON "support_tickets" ("type" ASC);

-- CreateIndex
CREATE INDEX "support_tickets:type:desc_btree" ON "support_tickets" ("type" DESC);

UPDATE "support_tickets"
SET
  "type" = 'GLOBAL'
WHERE
  "creator_id" IS NULL;

UPDATE "support_tickets"
SET
  "type" = 'CREATOR'
WHERE
  "creator_id" IS NOT NULL;

ALTER TABLE "support_tickets"
ALTER COLUMN "type"
SET
  NOT NULL;
