DROP VIEW IF EXISTS users_statistics;

CREATE OR REPLACE VIEW users_statistics AS

SELECT
  users.id                                               AS user_id,

  COALESCE(transactions_agg.total_earned, 0)             AS total_earned,
  COALESCE(wagers_agg.total_wagered, 0)                  AS total_wagered,
  COALESCE(wallets_agg.tokens_balance, 0)                AS tokens_balance,
  COALESCE(watch_agg.total_watch_time, 0)                AS total_watch_time,
  COALESCE(quests_agg.quests_completed, 0)               AS quests_completed

FROM public.users AS users

-- TRANSACTIONS
LEFT JOIN (
  SELECT
    wallets.user_id          AS user_id,
    SUM(transactions.amount) FILTER (WHERE transactions.type = 'CREDIT') AS total_earned
  FROM public.transactions
  JOIN public.wallets  ON transactions.wallet_id = wallets.id
  GROUP BY wallets.user_id
) AS transactions_agg ON transactions_agg.user_id = users.id

-- WAGERS
LEFT JOIN (
  SELECT
    subscriptions.subscriber_id                AS user_id,
    SUM(users_casino_wagers.wagered)           AS total_wagered
  FROM public.users_casino_wagers
  JOIN public.subscriptions_referrals ON users_casino_wagers.subscription_referral_id = subscriptions_referrals.id
  JOIN public.subscriptions ON subscriptions_referrals.subscription_id = subscriptions.id
  GROUP BY subscriptions.subscriber_id
) AS wagers_agg ON wagers_agg.user_id = users.id

-- WALLETS
LEFT JOIN (
  SELECT
    wallets.user_id             AS user_id,
    SUM(wallets.balance)        AS tokens_balance
  FROM public.wallets
  GROUP BY wallets.user_id
) AS wallets_agg ON wallets_agg.user_id = users.id

-- WATCHES
LEFT JOIN (
  SELECT
    user_challenges.user_id AS user_id,
    SUM(user_challenges.progress_duration) FILTER (WHERE challenge_templates.type = 'TIME_BASED') AS total_watch_time
  FROM public.user_challenges
  JOIN public.store_challenges    ON store_challenges.id = user_challenges.store_challenge_id
  JOIN public.stores              ON stores.id = store_challenges.store_id
  JOIN public.challenge_templates ON challenge_templates.id = store_challenges.task_template_id
  GROUP BY user_challenges.user_id
) AS watch_agg ON watch_agg.user_id = users.id

-- QUESTS
LEFT JOIN (
  SELECT
    user_challenges.user_id AS user_id,
    COUNT(*) FILTER (WHERE user_challenges.status = 'COMPLETED') AS quests_completed
  FROM public.user_challenges
  GROUP BY user_challenges.user_id
) AS quests_agg ON quests_agg.user_id = users.id;
