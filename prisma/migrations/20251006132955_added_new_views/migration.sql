DROP VIEW IF EXISTS subscriptions_statistics;

CREATE OR REPLACE VIEW subscriptions_statistics AS

SELECT
  subscriptions.id                                       AS subscription_id,

  COALESCE(transactions_agg.total_earned, 0)             AS total_earned,
  COALESCE(wagers_agg.total_wagered, 0)                  AS total_wagered,
  COALESCE(wallets_agg.tokens_balance, 0)                AS tokens_balance,
  COALESCE(watch_agg.total_watch_time, 0)                AS total_watch_time,
  COALESCE(quests_agg.quests_completed, 0)               AS quests_completed

FROM public.subscriptions AS subscriptions

-- TRANSACTIONS
LEFT JOIN (
  SELECT
    wallets.user_id          AS user_id,
    stores.owner_id          AS creator_id,
    SUM(transactions.amount) FILTER (WHERE transactions.type = 'CREDIT') AS total_earned
  FROM public.transactions
  JOIN public.wallets  ON transactions.wallet_id = wallets.id
  JOIN public.stores   ON wallets.store_id = stores.id
  GROUP BY wallets.user_id, stores.owner_id
) AS transactions_agg
  ON transactions_agg.creator_id = subscriptions.subscriber_to_id
  AND transactions_agg.user_id = subscriptions.subscriber_id

-- WAGERS
LEFT JOIN (
  SELECT
    subscriptions.subscriber_id                AS user_id,
    users_casino_wagers.creator_id             AS creator_id,
    SUM(users_casino_wagers.wagered)           AS total_wagered
  FROM public.users_casino_wagers
  JOIN public.subscriptions_referrals ON users_casino_wagers.subscription_referral_id = subscriptions_referrals.id
  JOIN public.subscriptions ON subscriptions_referrals.subscription_id = subscriptions.id
  GROUP BY subscriptions.subscriber_id, users_casino_wagers.creator_id
) AS wagers_agg
  ON wagers_agg.creator_id = subscriptions.subscriber_to_id
  AND wagers_agg.user_id = subscriptions.subscriber_id

-- WALLETS
LEFT JOIN (
  SELECT
    wallets.user_id             AS user_id,
    stores.owner_id             AS creator_id,
    SUM(wallets.balance)        AS tokens_balance
  FROM public.wallets
  JOIN public.stores ON wallets.store_id = stores.id
  GROUP BY wallets.user_id, stores.owner_id
) AS wallets_agg
  ON wallets_agg.creator_id = subscriptions.subscriber_to_id
  AND wallets_agg.user_id = subscriptions.subscriber_id

-- WATCHES
LEFT JOIN (
  SELECT
    user_challenges.user_id AS user_id,
    stores.owner_id         AS creator_id,
    SUM(user_challenges.progress_duration) AS total_watch_time
  FROM public.user_challenges
  JOIN public.store_challenges    ON store_challenges.id = user_challenges.store_challenge_id
  JOIN public.stores              ON stores.id = store_challenges.store_id
  JOIN public.challenge_templates ON challenge_templates.id = store_challenges.task_template_id
  WHERE challenge_templates.type = 'TIME_BASED'
  GROUP BY user_challenges.user_id, stores.owner_id
) AS watch_agg
  ON watch_agg.creator_id = subscriptions.subscriber_to_id
  AND watch_agg.user_id = subscriptions.subscriber_id

-- QUESTS
LEFT JOIN (
  SELECT
    user_challenges.user_id AS user_id,
    stores.owner_id         AS creator_id,
    COUNT(*)                AS quests_completed
  FROM public.user_challenges
  JOIN public.store_challenges ON store_challenges.id = user_challenges.store_challenge_id
  JOIN public.stores           ON stores.id = store_challenges.store_id
  GROUP BY user_challenges.user_id, stores.owner_id
) AS quests_agg
  ON quests_agg.creator_id = subscriptions.subscriber_to_id
  AND quests_agg.user_id = subscriptions.subscriber_id;
