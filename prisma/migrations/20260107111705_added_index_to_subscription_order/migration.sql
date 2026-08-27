/*
Warnings:

- A unique constraint covering the columns `[subscriber_id,order]` on the table `subscriptions` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE INDEX "subscriptions:order:asc_btree" ON "subscriptions" ("order" ASC);

-- CreateIndex
CREATE INDEX "subscriptions:order:desc_btree" ON "subscriptions" ("order" DESC);
