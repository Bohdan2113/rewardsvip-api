/*
  Warnings:

  - A unique constraint covering the columns `[custom_domain]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[custom_domain_cfid]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "users_custom_domain_key" ON "users"("custom_domain");

-- CreateIndex
CREATE UNIQUE INDEX "users_custom_domain_cfid_key" ON "users"("custom_domain_cfid");
