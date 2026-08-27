DELETE FROM "challenge_providers"
WHERE
  "casino_provider_id" IN (
    SELECT
      "id"
    FROM
      "casino_providers"
    WHERE
      "provider" IS NOT NULL
      AND "is_integrated" = FALSE
  );
