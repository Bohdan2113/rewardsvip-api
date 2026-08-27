WITH
  summary AS (
    SELECT
      ctid,
      ROW_NUMBER() OVER (
        PARTITION BY
          provider,
          LOWER(account_slug)
        ORDER BY
          updated_at DESC,
          created_at DESC
      ) AS rk
    FROM
      users_oauth_tokens
    WHERE
      account_slug IS NOT NULL
  )
DELETE FROM users_oauth_tokens
WHERE
  ctid IN (
    SELECT
      ctid
    FROM
      summary
    WHERE
      rk > 1
  );

UPDATE users_oauth_tokens
SET
  account_slug = LOWER(account_slug)
WHERE
  account_slug IS NOT NULL;
