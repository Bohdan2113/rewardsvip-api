-- AlterTable
ALTER TABLE "public"."users_notes" ADD COLUMN     "staff_id" INTEGER;

-- AddForeignKey
ALTER TABLE "public"."users_notes" ADD CONSTRAINT "users_notes_staff_id_fkey" FOREIGN KEY ("staff_id") REFERENCES "public"."staffs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
