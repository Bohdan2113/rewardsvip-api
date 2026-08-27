UPDATE "support_tickets"
SET
  "assigned_staff_id" = NULL;

-- DropForeignKey
ALTER TABLE "support_tickets"
DROP CONSTRAINT "support_tickets_assigned_staff_id_fkey";

-- AlterTable
ALTER TABLE "support_tickets"
ADD COLUMN "assigned_admin_id" INTEGER;

-- AddForeignKey
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_assigned_staff_id_fkey" FOREIGN KEY ("assigned_staff_id") REFERENCES "staffs" ("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_assigned_admin_id_fkey" FOREIGN KEY ("assigned_admin_id") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE CASCADE;
