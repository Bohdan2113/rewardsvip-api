CREATE
OR REPLACE VIEW casino_providers_categories_statistics AS
SELECT
  cpc.id AS category_id,
  COUNT(DISTINCT ucc.user_id) AS members
FROM
  "casino_providers_categories" cpc
  LEFT JOIN "casino_providers_to_categories" cptc ON cpc.id = cptc.category_id
  LEFT JOIN "users_casino_connections" ucc ON cptc.provider_id = ucc.provider_id
GROUP BY
  cpc.id,
  cpc.name,
  cpc.slug;
