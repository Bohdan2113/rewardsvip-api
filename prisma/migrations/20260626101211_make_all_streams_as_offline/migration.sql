UPDATE "users"
SET
  "is_live" = FALSE;

UPDATE "users_oauth_tokens"
SET
  "stream_online" = FALSE;
