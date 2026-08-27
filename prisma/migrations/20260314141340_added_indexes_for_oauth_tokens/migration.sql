/*
  Warnings:

  - A unique constraint covering the columns `[provider,account_slug]` on the table `users_oauth_tokens` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE INDEX "users_oauth_tokens:account_slug:asc_btree" ON "users_oauth_tokens"("account_slug" ASC);

-- CreateIndex
CREATE INDEX "users_oauth_tokens:account_slug:desc_btree" ON "users_oauth_tokens"("account_slug" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "users_oauth_tokens_provider_account_slug_key" ON "users_oauth_tokens"("provider", "account_slug");
