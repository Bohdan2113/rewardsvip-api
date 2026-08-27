/*
  Warnings:

  - A unique constraint covering the columns `[site_slug]` on the table `creators_settings` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "creators_settings_site_slug_key" ON "creators_settings"("site_slug");
