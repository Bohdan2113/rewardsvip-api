UPDATE "users"
SET
  "two_factor_topt_secret" = NULL,
  "two_factor_topt_backups" = NULL,
  "two_factor_topt_enabled" = FALSE;
