/*
  Warnings:

  - You are about to drop the column `store_id` on the `users` table. All the data in the column will be lost.

*/

-- DropIndex
DROP INDEX "public"."users_store_id_key";

-- AlterTable
ALTER TABLE "public"."users" DROP COLUMN "store_id";
