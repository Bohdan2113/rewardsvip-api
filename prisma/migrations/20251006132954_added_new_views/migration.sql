DROP VIEW IF EXISTS creator_statistic;

CREATE OR REPLACE VIEW creators_statistics AS
SELECT
  users.id                                                 AS creator_id,

  COALESCE(subscriptions_agg.users_count, 0)               AS users_count,
  COALESCE(subscriptions_agg.users_monthly_count, 0)       AS users_monthly_count,

  COALESCE(transactions_agg.earned_total, 0)               AS earned_total,
  COALESCE(transactions_agg.earned_monthly_total, 0)       AS earned_monthly_total,

  COALESCE(wagers_agg.wagered_total, 0)                    AS wagered_total,
  COALESCE(wagers_agg.wagered_monthly_total, 0)            AS wagered_monthly_total,

  COALESCE(leaderboards_agg.leaderboards_count, 0)         AS leaderboards_count,
  COALESCE(leaderboards_agg.leaderboards_active_count, 0)  AS leaderboards_active_count,

  COALESCE(quests_agg.quests_count, 0)                     AS quests_count,
  COALESCE(quests_agg.quests_active_count, 0)              AS quests_active_count,

  COALESCE(watch_agg.watch_time_total, 0)                  AS watch_time_total,
  COALESCE(watch_agg.watch_time_monthly_total, 0)          AS watch_time_monthly_total

FROM public.users AS users

-- SUBSCRIBERS
LEFT JOIN (
  SELECT
    subscriptions.subscriber_to_id AS creator_id,
    COUNT(*) AS users_count,
    COUNT(*) FILTER (WHERE subscriptions.created_at >= NOW() - INTERVAL '1 month') AS users_monthly_count
  FROM public.subscriptions
  GROUP BY subscriptions.subscriber_to_id
) AS subscriptions_agg ON subscriptions_agg.creator_id = users.id

-- TRANSACTIONS
LEFT JOIN (
  SELECT
    stores.owner_id AS creator_id,
    SUM(transactions.amount) FILTER (WHERE transactions.type = 'CREDIT') AS earned_total,
    SUM(transactions.amount) FILTER ( WHERE transactions.type = 'CREDIT' AND transactions.created_at >= NOW() - INTERVAL '1 month') AS earned_monthly_total
  FROM public.transactions
  JOIN public.wallets ON transactions.wallet_id = wallets.id
  JOIN public.stores  ON wallets.store_id = stores.id
  GROUP BY stores.owner_id
) AS transactions_agg ON transactions_agg.creator_id = users.id

-- WAGERS
LEFT JOIN (
  SELECT
    users_casino_wagers.creator_id AS creator_id,
    SUM(users_casino_wagers.wagered) AS wagered_total,
    SUM(users_casino_wagers.wagered) FILTER (WHERE users_casino_wagers.created_at >= NOW() - INTERVAL '1 month') AS wagered_monthly_total
  FROM public.users_casino_wagers
  GROUP BY users_casino_wagers.creator_id
) AS wagers_agg ON wagers_agg.creator_id = users.id

-- LEADERBOARDS
LEFT JOIN (
  SELECT
    leaderboards.creator_id AS creator_id,
    COUNT(*) AS leaderboards_count,
    COUNT(*) FILTER (WHERE leaderboards.started_at <= NOW() AND leaderboards.ended_at >= NOW()) AS leaderboards_active_count
  FROM public.leaderboards
  GROUP BY leaderboards.creator_id
) AS leaderboards_agg ON leaderboards_agg.creator_id = users.id

-- CHALLENGES
LEFT JOIN (
  SELECT
    stores.owner_id AS creator_id,
    COUNT(*) AS quests_count,
    COUNT(*) FILTER (WHERE store_challenges.is_deleted = false) AS quests_active_count
  FROM public.store_challenges
  JOIN public.stores ON stores.id = store_challenges.store_id
  GROUP BY stores.owner_id
) AS quests_agg ON quests_agg.creator_id = users.id

-- WATCHES
LEFT JOIN (
  SELECT
    stores.owner_id AS creator_id,
    SUM(user_challenges.progress_duration) AS watch_time_total,
    SUM(user_challenges.progress_duration) FILTER (WHERE user_challenges.created_at >= NOW() - INTERVAL '1 month') AS watch_time_monthly_total
  FROM public.user_challenges
  JOIN public.store_challenges ON store_challenges.id = user_challenges.store_challenge_id
  JOIN public.stores ON stores.id = store_challenges.store_id
  JOIN public.challenge_templates ON challenge_templates.id = store_challenges.task_template_id
  WHERE challenge_templates.type = 'TIME_BASED'
  GROUP BY stores.owner_id
) AS watch_agg ON watch_agg.creator_id = users.id

WHERE 'CREATOR' = ANY(users.roles);
