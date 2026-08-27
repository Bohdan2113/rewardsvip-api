/*
  Warnings:

  - A unique constraint covering the columns `[provider]` on the table `casino_providers` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "casino_providers_provider_key" ON "casino_providers"("provider");
