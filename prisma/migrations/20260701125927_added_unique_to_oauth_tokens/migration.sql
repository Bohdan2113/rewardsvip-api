-- CreateIndex
CREATE UNIQUE INDEX "users_oauth_tokens_account_id_account_slug_key" ON "users_oauth_tokens" ("account_id", "account_slug");
