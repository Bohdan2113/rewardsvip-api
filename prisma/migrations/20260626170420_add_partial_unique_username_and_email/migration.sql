-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "users_username_key" ON "users" ("username")
WHERE
  (is_deleted = 'false');

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users" ("email")
WHERE
  (is_deleted = 'false');
