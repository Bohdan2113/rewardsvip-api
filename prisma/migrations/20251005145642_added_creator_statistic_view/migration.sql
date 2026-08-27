DROP VIEW IF EXISTS creator_statistic;

CREATE VIEW creator_statistic AS
SELECT
  users.id AS creator_id,

  COALESCE(subscriptions_agg.users_count, 0)               AS users_count,
  COALESCE(subscriptions_agg.users_monthly_count, 0)       AS users_monthly_count,

  COALESCE(transactions_agg.earned_total, 0)               AS earned_total,
  COALESCE(transactions_agg.earned_monthly_total, 0)       AS earned_monthly_total,

  COALESCE(wagers_agg.wagered_total, 0)                    AS wagered_total,
  COALESCE(wagers_agg.wagered_monthly_total, 0)            AS wagered_monthly_total,

  COALESCE(leaderboards_agg.leaderboards_count, 0)         AS leaderboards_count,
  COALESCE(leaderboards_agg.leaderboards_active_count, 0)  AS leaderboards_active_count

FROM public.users AS users

LEFT JOIN (
  SELECT
    subscriptions.subscriber_to_id AS subscriber_to_id,
    COUNT(*) AS users_count,
    COUNT(*) FILTER (WHERE subscriptions.created_at >= NOW() - INTERVAL '1 month') AS users_monthly_count
  FROM public.subscriptions AS subscriptions
  GROUP BY subscriptions.subscriber_to_id
) AS subscriptions_agg ON subscriptions_agg.subscriber_to_id = users.id

LEFT JOIN (
  SELECT
    stores.owner_id AS owner_id,
    SUM(transactions.amount) FILTER (WHERE transactions.type = 'CREDIT') AS earned_total,
    SUM(transactions.amount) FILTER (WHERE transactions.type = 'CREDIT' AND transactions.created_at >= NOW() - INTERVAL '1 month') AS earned_monthly_total
  FROM public.transactions AS transactions
  JOIN public.wallets AS wallets ON transactions.wallet_id = wallets.id
  JOIN public.stores  AS stores  ON wallets.store_id = stores.id
  GROUP BY stores.owner_id
) AS transactions_agg ON transactions_agg.owner_id = users.id

LEFT JOIN (
  SELECT
    users_casino_wagers.creator_id AS creator_id,
    SUM(users_casino_wagers.wagered) AS wagered_total,
    SUM(users_casino_wagers.wagered) FILTER (WHERE users_casino_wagers.created_at >= NOW() - INTERVAL '1 month') AS wagered_monthly_total
  FROM public.users_casino_wagers AS users_casino_wagers
  GROUP BY users_casino_wagers.creator_id
) AS wagers_agg ON wagers_agg.creator_id = users.id

LEFT JOIN (
  SELECT
    leaderboards.creator_id AS creator_id,
    COUNT(*) AS leaderboards_count,
    COUNT(*) FILTER (WHERE leaderboards.started_at <= NOW() AND leaderboards.ended_at >= NOW()) AS leaderboards_active_count
  FROM public.leaderboards AS leaderboards
  GROUP BY leaderboards.creator_id
) AS leaderboards_agg ON leaderboards_agg.creator_id = users.id

WHERE 'CREATOR' = ANY(users.roles);
