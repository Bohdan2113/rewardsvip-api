/*
  Warnings:

  - You are about to drop the column `role` on the `users` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "ActionEnum" AS ENUM ('manage', 'create', 'read', 'update', 'delete');

-- CreateEnum
CREATE TYPE "SubjectsEnum" AS ENUM ('Role', 'Permission', 'User', 'all');

-- DropIndex
DROP INDEX "users:role:asc_btree";

-- DropIndex
DROP INDEX "users:role:desc_btree";

-- AlterTable
ALTER TABLE "users" DROP COLUMN "role";

-- DropEnum
DROP TYPE "UserRole";

-- CreateTable
CREATE TABLE "permissions" (
    "id" SERIAL NOT NULL,
    "action" "ActionEnum" NOT NULL,
    "subject" "SubjectsEnum" NOT NULL,
    "role_id" INTEGER NOT NULL,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users_roles" (
    "user_id" INTEGER NOT NULL,
    "role_id" INTEGER NOT NULL,

    CONSTRAINT "users_roles_pkey" PRIMARY KEY ("user_id","role_id")
);

-- CreateIndex
CREATE INDEX "permissions:role_id:asc_btree" ON "permissions"("role_id" ASC);

-- CreateIndex
CREATE INDEX "permissions:role_id:desc_btree" ON "permissions"("role_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "permissions_action_subject_role_id_key" ON "permissions"("action", "subject", "role_id");

-- CreateIndex
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");

-- CreateIndex
CREATE INDEX "roles:name:asc_btree" ON "roles"("name" ASC);

-- CreateIndex
CREATE INDEX "roles:name:desc_btree" ON "roles"("name" DESC);

-- CreateIndex
CREATE INDEX "roles:name:gin" ON "roles" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "users_roles:user_id:asc_btree" ON "users_roles"("user_id" ASC);

-- CreateIndex
CREATE INDEX "users_roles:user_id:desc_btree" ON "users_roles"("user_id" DESC);

-- CreateIndex
CREATE INDEX "users_roles:role_id:asc_btree" ON "users_roles"("user_id" ASC);

-- CreateIndex
CREATE INDEX "users_roles:role_id:desc_btree" ON "users_roles"("user_id" DESC);

-- AddForeignKey
ALTER TABLE "permissions" ADD CONSTRAINT "permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_roles" ADD CONSTRAINT "users_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_roles" ADD CONSTRAINT "users_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "users:email_password_btree" RENAME TO "users:email_password:btree";

-- RenameIndex
ALTER INDEX "users:username_password_btree" RENAME TO "users:username_password:btree";
