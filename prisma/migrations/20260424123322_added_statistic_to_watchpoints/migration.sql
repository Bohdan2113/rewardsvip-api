DROP VIEW IF EXISTS users_statistics;

CREATE
OR REPLACE VIEW users_statistics AS
SELECT
  -- common
  users.id AS user_id,
  -- wallets
  COALESCE(wallets_agg.wallets_balances_total, 0) AS wallets_balances_total,
  -- subscriptions
  COALESCE(subscriptions_agg.subscriptions_count, 0) AS subscriptions_count,
  COALESCE(subscriptions_agg.subscriptions_monthly_count, 0) AS subscriptions_monthly_count,
  -- earns
  COALESCE(earns_agg.earns_total, 0) AS earns_total,
  COALESCE(earns_agg.earns_monthly_total, 0) AS earns_monthly_total,
  -- wagers
  COALESCE(earns_agg.wagers_total, 0) AS wagers_total,
  COALESCE(earns_agg.wagers_monthly_total, 0) AS wagers_monthly_total,
  -- streams
  COALESCE(earns_agg.watch_time_total, 0) AS watch_time_total,
  COALESCE(earns_agg.watch_time_monthly_total, 0) AS watch_time_monthly_total,
  -- livestreams
  COALESCE(livestreams_agg.watch_time_total, 0) AS live_steams_watch_time_total,
  COALESCE(livestreams_agg.watch_time_monthly_total, 0) AS live_streams_watch_time_monthly_total,
  COALESCE(livestreams_agg.watch_points_total, 0) AS live_steams_watch_points_total,
  COALESCE(livestreams_agg.watch_points_monthly_total, 0) AS live_streams_watch_time_points_total,
  -- achievements
  COALESCE(achievements_agg.achievements_count, 0) AS achievements_count,
  COALESCE(achievements_agg.achievements_monthly_count, 0) AS achievements_monthly_count,
  -- leaderboards
  COALESCE(leaderboards_agg.leaderboards_count, 0) AS leaderboards_count,
  COALESCE(leaderboards_agg.leaderboards_monthly_count, 0) AS leaderboards_monthly_count,
  COALESCE(leaderboards_agg.leaderboards_active_count, 0) AS leaderboards_active_count,
  COALESCE(leaderboards_agg.leaderboards_completed_count, 0) AS leaderboards_completed_count,
  -- challenges standart
  COALESCE(challenges_agg.challenges_count, 0) AS challenges_count,
  COALESCE(challenges_agg.challenges_monthly_count, 0) AS challenges_monthly_count,
  COALESCE(challenges_agg.challenges_active_count, 0) AS challenges_active_count,
  COALESCE(challenges_agg.challenges_pending_count, 0) AS challenges_pending_count,
  COALESCE(challenges_agg.challenges_pending_tokens, 0) AS challenges_pending_tokens,
  COALESCE(challenges_agg.challenges_completed_count, 0) AS challenges_completed_count,
  -- challenges wagers
  COALESCE(challenges_agg.challenges_wagers_count, 0) AS challenges_wagers_count,
  COALESCE(challenges_agg.challenges_wagers_monthly_count, 0) AS challenges_wagers_monthly_count,
  COALESCE(challenges_agg.challenges_wagers_active_count, 0) AS challenges_wagers_active_count,
  COALESCE(challenges_agg.challenges_wagers_pending_count, 0) AS challenges_wagers_pending_count,
  COALESCE(
    challenges_agg.challenges_wagers_pending_tokens,
    0
  ) AS challenges_wagers_pending_tokens,
  COALESCE(
    challenges_agg.challenges_wagers_completed_count,
    0
  ) AS challenges_wagers_completed_count,
  -- raffles
  COALESCE(raffles_agg.raffles_count, 0) AS raffles_count,
  COALESCE(raffles_agg.raffles_monthly_count, 0) AS raffles_monthly_count,
  COALESCE(raffles_agg.raffles_active_count, 0) AS raffles_active_count,
  COALESCE(raffles_agg.raffles_completed_count, 0) AS raffles_completed_count
FROM
  public.users AS users
  -- wallets
  LEFT JOIN (
    SELECT
      wallets.user_id AS user_id,
      SUM(wallets.balance) AS wallets_balances_total
    FROM
      public.wallets
    WHERE
      wallets.type = 'STREAMER'
    GROUP BY
      wallets.user_id
  ) AS wallets_agg ON wallets_agg.user_id = users.id
  -- subscriptions
  LEFT JOIN (
    SELECT
      subscriptions.subscriber_id AS user_id,
      COUNT(*) AS subscriptions_count,
      COUNT(*) FILTER (
        WHERE
          subscriptions.created_at >= NOW () - INTERVAL '1 month'
      ) AS subscriptions_monthly_count
    FROM
      public.subscriptions
    GROUP BY
      subscriptions.subscriber_id
  ) AS subscriptions_agg ON subscriptions_agg.user_id = users.id
  -- earns
  LEFT JOIN (
    SELECT
      wallets.user_id AS user_id,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'STREAMER'
      ) AS earns_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'STREAMER'
          AND transactions.created_at >= NOW () - INTERVAL '1 month'
      ) AS earns_monthly_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'WAGER'
      ) AS wagers_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'WAGER'
          AND transactions.created_at >= NOW () - INTERVAL '1 month'
      ) AS wagers_monthly_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'TIME_BASED'
      ) AS watch_time_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'TIME_BASED'
          AND transactions.created_at >= NOW () - INTERVAL '1 month'
      ) AS watch_time_monthly_total
    FROM
      public.transactions
      JOIN public.wallets ON transactions.wallet_id = wallets.id
    GROUP BY
      wallets.user_id
  ) AS earns_agg ON earns_agg.user_id = users.id
  -- livestreams
  LEFT JOIN (
    SELECT
      live_streams_watches.user_id AS user_id,
      SUM(live_streams_watches.duration) AS watch_time_total,
      SUM(live_streams_watches.duration) FILTER (
        WHERE
          live_streams_watches.created_at >= NOW () - INTERVAL '1 month'
      ) AS watch_time_monthly_total,
      SUM(live_streams_watches.points) AS watch_points_total,
      SUM(live_streams_watches.points) FILTER (
        WHERE
          live_streams_watches.created_at >= NOW () - INTERVAL '1 month'
      ) AS watch_points_monthly_total
    FROM
      public.live_streams_watches
      JOIN public.live_streams ON live_streams_watches.live_stream_id = live_streams.id
    GROUP BY
      live_streams_watches.user_id
  ) AS livestreams_agg ON livestreams_agg.user_id = users.id
  -- achievements
  LEFT JOIN (
    SELECT
      user_achievements.user_id AS user_id,
      COUNT(*) AS achievements_count,
      COUNT(*) FILTER (
        WHERE
          user_achievements.created_at >= NOW () - INTERVAL '1 month'
      ) AS achievements_monthly_count
    FROM
      public.user_achievements
    GROUP BY
      user_achievements.user_id
  ) AS achievements_agg ON achievements_agg.user_id = users.id
  -- leaderboards
  LEFT JOIN (
    SELECT
      subscriptions.subscriber_id AS user_id,
      COUNT(*) AS leaderboards_count,
      COUNT(*) FILTER (
        WHERE
          leaderboards.created_at >= NOW () - INTERVAL '1 month'
      ) AS leaderboards_monthly_count,
      COUNT(*) FILTER (
        WHERE
          leaderboards.started_at <= NOW ()
      ) AS leaderboards_active_count,
      COUNT(*) FILTER (
        WHERE
          leaderboards.ended_at < NOW ()
      ) AS leaderboards_completed_count
    FROM
      public.leaderboards
      JOIN public.leaderboards_records ON leaderboards.id = leaderboards_records.leaderboard_id
      JOIN public.subscriptions_referrals ON leaderboards_records.subscription_referral_id = subscriptions_referrals.id
      JOIN public.subscriptions ON subscriptions.id = subscriptions_referrals.subscription_id
    GROUP BY
      subscriptions.subscriber_id
  ) AS leaderboards_agg ON leaderboards_agg.user_id = users.id
  -- challenges
  LEFT JOIN (
    SELECT
      user_challenges.user_id AS user_id,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
      ) AS challenges_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
      ) AS challenges_wagers_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.created_at >= NOW () - INTERVAL '1 month'
      ) AS challenges_monthly_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.created_at >= NOW () - INTERVAL '1 month'
      ) AS challenges_wagers_monthly_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.status IN ('IN_PROCESS')
      ) AS challenges_active_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.status IN ('IN_PROCESS')
      ) AS challenges_wagers_active_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.status IN ('CAN_REWARD')
      ) AS challenges_pending_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.status IN ('CAN_REWARD')
      ) AS challenges_wagers_pending_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.status IN ('COMPLETED')
      ) AS challenges_completed_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.status IN ('COMPLETED')
      ) AS challenges_wagers_completed_count,
      SUM(store_challenges.reward_amount) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.status IN ('CAN_REWARD')
      ) AS challenges_pending_tokens,
      SUM(store_challenges.reward_amount) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.status IN ('CAN_REWARD')
      ) AS challenges_wagers_pending_tokens
    FROM
      public.user_challenges
      JOIN public.store_challenges ON store_challenges.id = user_challenges.store_challenge_id
      JOIN public.challenge_templates ON challenge_templates.id = store_challenges.task_template_id
    GROUP BY
      user_challenges.user_id
  ) AS challenges_agg ON challenges_agg.user_id = users.id
  -- raffles
  LEFT JOIN (
    SELECT
      raffle_ticket.user_id AS user_id,
      COUNT(*) AS raffles_count,
      COUNT(*) FILTER (
        WHERE
          store_raffles.created_at >= NOW () - INTERVAL '1 month'
      ) AS raffles_monthly_count,
      COUNT(*) FILTER (
        WHERE
          store_raffles.start_at <= NOW ()
      ) AS raffles_active_count,
      COUNT(*) FILTER (
        WHERE
          store_raffles.end_at <= NOW ()
      ) AS raffles_completed_count
    FROM
      public.store_raffles
      JOIN public.raffle_ticket ON store_raffles.id = raffle_ticket.raffle_id
    GROUP BY
      raffle_ticket.user_id
  ) AS raffles_agg ON raffles_agg.user_id = users.id;

DROP VIEW IF EXISTS creators_statistics;

CREATE
OR REPLACE VIEW creators_statistics AS
SELECT
  -- common
  users.id AS creator_id,
  -- wallets
  COALESCE(wallets_agg.wallets_balances_total, 0) AS wallets_balances_total,
  -- subscriptions
  COALESCE(subscriptions_agg.subscriptions_count, 0) AS subscriptions_count,
  COALESCE(subscriptions_agg.subscriptions_monthly_count, 0) AS subscriptions_monthly_count,
  -- earns
  COALESCE(earns_agg.earns_total, 0) AS earns_total,
  COALESCE(earns_agg.earns_monthly_total, 0) AS earns_monthly_total,
  -- wagers
  COALESCE(earns_agg.wagers_total, 0) AS wagers_total,
  COALESCE(earns_agg.wagers_monthly_total, 0) AS wagers_monthly_total,
  -- streams
  COALESCE(earns_agg.watch_time_total, 0) AS watch_time_total,
  COALESCE(earns_agg.watch_time_monthly_total, 0) AS watch_time_monthly_total,
  -- livestreams
  COALESCE(livestreams_agg.watch_time_total, 0) AS live_steams_watch_time_total,
  COALESCE(livestreams_agg.watch_time_monthly_total, 0) AS live_streams_watch_time_monthly_total,
  COALESCE(livestreams_agg.watch_points_total, 0) AS live_steams_watch_points_total,
  COALESCE(livestreams_agg.watch_points_monthly_total, 0) AS live_streams_watch_time_points_total,
  -- lootboxes
  COALESCE(lootboxes_agg.lootboxes_count, 0) AS lootboxes_count,
  COALESCE(lootboxes_agg.lootboxes_monthly_count, 0) AS lootboxes_monthly_count,
  -- achievements
  COALESCE(achievements_agg.achievements_count, 0) AS achievements_count,
  COALESCE(achievements_agg.achievements_monthly_count, 0) AS achievements_monthly_count,
  -- leaderboards
  COALESCE(leaderboards_agg.leaderboards_count, 0) AS leaderboards_count,
  COALESCE(leaderboards_agg.leaderboards_monthly_count, 0) AS leaderboards_monthly_count,
  COALESCE(leaderboards_agg.leaderboards_active_count, 0) AS leaderboards_active_count,
  COALESCE(leaderboards_agg.leaderboards_completed_count, 0) AS leaderboards_completed_count,
  -- challenges standart
  COALESCE(challenges_agg.challenges_count, 0) AS challenges_count,
  COALESCE(challenges_agg.challenges_monthly_count, 0) AS challenges_monthly_count,
  COALESCE(challenges_agg.challenges_active_count, 0) AS challenges_active_count,
  COALESCE(challenges_agg.challenges_pending_count, 0) AS challenges_pending_count,
  COALESCE(challenges_agg.challenges_pending_tokens, 0) AS challenges_pending_tokens,
  COALESCE(challenges_agg.challenges_completed_count, 0) AS challenges_completed_count,
  -- challenges wagers
  COALESCE(challenges_agg.challenges_wagers_count, 0) AS challenges_wagers_count,
  COALESCE(challenges_agg.challenges_wagers_monthly_count, 0) AS challenges_wagers_monthly_count,
  COALESCE(challenges_agg.challenges_wagers_active_count, 0) AS challenges_wagers_active_count,
  COALESCE(challenges_agg.challenges_wagers_pending_count, 0) AS challenges_wagers_pending_count,
  COALESCE(
    challenges_agg.challenges_wagers_pending_tokens,
    0
  ) AS challenges_wagers_pending_tokens,
  COALESCE(
    challenges_agg.challenges_wagers_completed_count,
    0
  ) AS challenges_wagers_completed_count,
  -- raffles
  COALESCE(raffles_agg.raffles_count, 0) AS raffles_count,
  COALESCE(raffles_agg.raffles_monthly_count, 0) AS raffles_monthly_count,
  COALESCE(raffles_agg.raffles_active_count, 0) AS raffles_active_count,
  COALESCE(raffles_agg.raffles_completed_count, 0) AS raffles_completed_count
FROM
  public.users AS users
  -- wallets
  LEFT JOIN (
    SELECT
      stores.owner_id AS creator_id,
      SUM(wallets.balance) AS wallets_balances_total
    FROM
      public.wallets
      JOIN public.stores ON wallets.store_id = stores.id
    WHERE
      wallets.type = 'STREAMER'
    GROUP BY
      stores.owner_id
  ) AS wallets_agg ON wallets_agg.creator_id = users.id
  -- subscriptions
  LEFT JOIN (
    SELECT
      subscriptions.subscribed_to_id AS creator_id,
      COUNT(*) AS subscriptions_count,
      COUNT(*) FILTER (
        WHERE
          subscriptions.created_at >= NOW () - INTERVAL '1 month'
      ) AS subscriptions_monthly_count
    FROM
      public.subscriptions
    GROUP BY
      subscriptions.subscribed_to_id
  ) AS subscriptions_agg ON subscriptions_agg.creator_id = users.id
  -- earns
  LEFT JOIN (
    SELECT
      stores.owner_id AS creator_id,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'STREAMER'
      ) AS earns_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'STREAMER'
          AND transactions.created_at >= NOW () - INTERVAL '1 month'
      ) AS earns_monthly_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'WAGER'
      ) AS wagers_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'WAGER'
          AND transactions.created_at >= NOW () - INTERVAL '1 month'
      ) AS wagers_monthly_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'TIME_BASED'
      ) AS watch_time_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'TIME_BASED'
          AND transactions.created_at >= NOW () - INTERVAL '1 month'
      ) AS watch_time_monthly_total
    FROM
      public.transactions
      JOIN public.wallets ON transactions.wallet_id = wallets.id
      JOIN public.stores ON wallets.store_id = stores.id
    GROUP BY
      stores.owner_id
  ) AS earns_agg ON earns_agg.creator_id = users.id
  -- livestreams
  LEFT JOIN (
    SELECT
      live_streams.creator_id AS creator_id,
      SUM(live_streams_watches.duration) AS watch_time_total,
      SUM(live_streams_watches.duration) FILTER (
        WHERE
          live_streams_watches.created_at >= NOW () - INTERVAL '1 month'
      ) AS watch_time_monthly_total,
      SUM(live_streams_watches.points) AS watch_points_total,
      SUM(live_streams_watches.points) FILTER (
        WHERE
          live_streams_watches.created_at >= NOW () - INTERVAL '1 month'
      ) AS watch_points_monthly_total
    FROM
      public.live_streams_watches
      JOIN public.live_streams ON live_streams_watches.live_stream_id = live_streams.id
    GROUP BY
      live_streams.creator_id
  ) AS livestreams_agg ON livestreams_agg.creator_id = users.id
  -- lootboxes
  LEFT JOIN (
    SELECT
      lootboxes.user_id AS creator_id,
      COUNT(lootboxes.id) AS lootboxes_count,
      COUNT(lootboxes.id) FILTER (
        WHERE
          lootboxes.created_at >= NOW () - INTERVAL '1 month'
      ) AS lootboxes_monthly_count
    FROM
      public.lootboxes
    GROUP BY
      lootboxes.user_id
  ) AS lootboxes_agg ON lootboxes_agg.creator_id = users.id
  -- achievements
  LEFT JOIN (
    SELECT
      achievements.creator_id AS creator_id,
      COUNT(*) AS achievements_count,
      COUNT(*) FILTER (
        WHERE
          user_achievements.created_at >= NOW () - INTERVAL '1 month'
      ) AS achievements_monthly_count
    FROM
      public.user_achievements
      JOIN public.achievements ON user_achievements.achievement_id = achievements.id
    GROUP BY
      achievements.creator_id
  ) AS achievements_agg ON achievements_agg.creator_id = users.id
  -- leaderboards
  LEFT JOIN (
    SELECT
      subscriptions.subscribed_to_id AS creator_id,
      COUNT(*) AS leaderboards_count,
      COUNT(*) FILTER (
        WHERE
          leaderboards.created_at >= NOW () - INTERVAL '1 month'
      ) AS leaderboards_monthly_count,
      COUNT(*) FILTER (
        WHERE
          leaderboards.started_at <= NOW ()
      ) AS leaderboards_active_count,
      COUNT(*) FILTER (
        WHERE
          leaderboards.ended_at <= NOW ()
      ) AS leaderboards_completed_count
    FROM
      public.leaderboards
      JOIN public.leaderboards_records ON leaderboards.id = leaderboards_records.leaderboard_id
      JOIN public.subscriptions_referrals ON leaderboards_records.subscription_referral_id = subscriptions_referrals.id
      JOIN public.subscriptions ON subscriptions.id = subscriptions_referrals.subscription_id
    GROUP BY
      subscriptions.subscribed_to_id
  ) AS leaderboards_agg ON leaderboards_agg.creator_id = users.id
  -- challenges
  LEFT JOIN (
    SELECT
      stores.owner_id AS creator_id,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
      ) AS challenges_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
      ) AS challenges_wagers_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.created_at >= NOW () - INTERVAL '1 month'
      ) AS challenges_monthly_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.created_at >= NOW () - INTERVAL '1 month'
      ) AS challenges_wagers_monthly_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.status IN ('IN_PROCESS')
      ) AS challenges_active_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.status IN ('IN_PROCESS')
      ) AS challenges_wagers_active_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.status IN ('CAN_REWARD')
      ) AS challenges_pending_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.status IN ('CAN_REWARD')
      ) AS challenges_wagers_pending_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.status IN ('COMPLETED')
      ) AS challenges_completed_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.status IN ('COMPLETED')
      ) AS challenges_wagers_completed_count,
      SUM(store_challenges.reward_amount) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.status IN ('CAN_REWARD')
      ) AS challenges_pending_tokens,
      SUM(store_challenges.reward_amount) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.status IN ('CAN_REWARD')
      ) AS challenges_wagers_pending_tokens
    FROM
      public.store_challenges
      JOIN public.stores ON store_challenges.store_id = stores.id
      JOIN public.user_challenges ON user_challenges.store_challenge_id = store_challenges.id
      JOIN public.challenge_templates ON challenge_templates.id = store_challenges.task_template_id
    GROUP BY
      stores.owner_id
  ) AS challenges_agg ON challenges_agg.creator_id = users.id
  -- raffles
  LEFT JOIN (
    SELECT
      stores.owner_id AS creator_id,
      COUNT(*) AS raffles_count,
      COUNT(*) FILTER (
        WHERE
          store_raffles.created_at >= NOW () - INTERVAL '1 month'
      ) AS raffles_monthly_count,
      COUNT(*) FILTER (
        WHERE
          store_raffles.start_at <= NOW ()
      ) AS raffles_active_count,
      COUNT(*) FILTER (
        WHERE
          store_raffles.end_at <= NOW ()
      ) AS raffles_completed_count
    FROM
      public.store_raffles
      JOIN public.stores ON store_raffles.store_id = stores.id
    GROUP BY
      stores.owner_id
  ) AS raffles_agg ON raffles_agg.creator_id = users.id;

DROP VIEW IF EXISTS subscriptions_statistics;

CREATE
OR REPLACE VIEW subscriptions_statistics AS
SELECT
  -- common
  subscriptions.id AS subscription_id,
  -- wallets
  COALESCE(wallets_agg.wallets_balances_total, 0) AS wallets_balances_total,
  -- earns
  COALESCE(earns_agg.earns_total, 0) AS earns_total,
  COALESCE(earns_agg.earns_monthly_total, 0) AS earns_monthly_total,
  -- wagers
  COALESCE(earns_agg.wagers_total, 0) AS wagers_total,
  COALESCE(earns_agg.wagers_monthly_total, 0) AS wagers_monthly_total,
  -- streams
  COALESCE(earns_agg.watch_time_total, 0) AS watch_time_total,
  COALESCE(earns_agg.watch_time_monthly_total, 0) AS watch_time_monthly_total,
  -- livestreams
  COALESCE(livestreams_agg.watch_time_total, 0) AS live_steams_watch_time_total,
  COALESCE(livestreams_agg.watch_time_monthly_total, 0) AS live_streams_watch_time_monthly_total,
  COALESCE(livestreams_agg.watch_points_total, 0) AS live_steams_watch_points_total,
  COALESCE(livestreams_agg.watch_points_monthly_total, 0) AS live_streams_watch_time_points_total,
  -- achievements
  COALESCE(achievements_agg.achievements_count, 0) AS achievements_count,
  COALESCE(achievements_agg.achievements_monthly_count, 0) AS achievements_monthly_count,
  -- leaderboards
  COALESCE(leaderboards_agg.leaderboards_count, 0) AS leaderboards_count,
  COALESCE(leaderboards_agg.leaderboards_monthly_count, 0) AS leaderboards_monthly_count,
  COALESCE(leaderboards_agg.leaderboards_active_count, 0) AS leaderboards_active_count,
  COALESCE(leaderboards_agg.leaderboards_completed_count, 0) AS leaderboards_completed_count,
  -- challenges standart
  COALESCE(challenges_agg.challenges_count, 0) AS challenges_count,
  COALESCE(challenges_agg.challenges_monthly_count, 0) AS challenges_monthly_count,
  COALESCE(challenges_agg.challenges_active_count, 0) AS challenges_active_count,
  COALESCE(challenges_agg.challenges_pending_count, 0) AS challenges_pending_count,
  COALESCE(challenges_agg.challenges_pending_tokens, 0) AS challenges_pending_tokens,
  COALESCE(challenges_agg.challenges_completed_count, 0) AS challenges_completed_count,
  -- challenges wagers
  COALESCE(challenges_agg.challenges_wagers_count, 0) AS challenges_wagers_count,
  COALESCE(challenges_agg.challenges_wagers_monthly_count, 0) AS challenges_wagers_monthly_count,
  COALESCE(challenges_agg.challenges_wagers_active_count, 0) AS challenges_wagers_active_count,
  COALESCE(challenges_agg.challenges_wagers_pending_count, 0) AS challenges_wagers_pending_count,
  COALESCE(
    challenges_agg.challenges_wagers_pending_tokens,
    0
  ) AS challenges_wagers_pending_tokens,
  COALESCE(
    challenges_agg.challenges_wagers_completed_count,
    0
  ) AS challenges_wagers_completed_count,
  -- raffles
  COALESCE(raffles_agg.raffles_count, 0) AS raffles_count,
  COALESCE(raffles_agg.raffles_monthly_count, 0) AS raffles_monthly_count,
  COALESCE(raffles_agg.raffles_active_count, 0) AS raffles_active_count,
  COALESCE(raffles_agg.raffles_completed_count, 0) AS raffles_completed_count
FROM
  public.subscriptions AS subscriptions
  -- wallets
  LEFT JOIN (
    SELECT
      wallets.user_id as user_id,
      stores.owner_id AS creator_id,
      SUM(wallets.balance) AS wallets_balances_total
    FROM
      public.wallets
      JOIN public.stores ON wallets.store_id = stores.id
    WHERE
      wallets.type = 'STREAMER'
    GROUP BY
      wallets.user_id,
      stores.owner_id
  ) AS wallets_agg ON wallets_agg.user_id = subscriptions.subscriber_id
  AND wallets_agg.creator_id = subscriptions.subscribed_to_id
  -- earns
  LEFT JOIN (
    SELECT
      wallets.user_id AS user_id,
      stores.owner_id AS creator_id,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'STREAMER'
      ) AS earns_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'STREAMER'
          AND transactions.created_at >= NOW () - INTERVAL '1 month'
      ) AS earns_monthly_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'WAGER'
      ) AS wagers_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'WAGER'
          AND transactions.created_at >= NOW () - INTERVAL '1 month'
      ) AS wagers_monthly_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'TIME_BASED'
      ) AS watch_time_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND wallets.type = 'TIME_BASED'
          AND transactions.created_at >= NOW () - INTERVAL '1 month'
      ) AS watch_time_monthly_total
    FROM
      public.transactions
      JOIN public.wallets ON transactions.wallet_id = wallets.id
      JOIN public.stores ON wallets.store_id = stores.id
    GROUP BY
      wallets.user_id,
      stores.owner_id
  ) AS earns_agg ON earns_agg.user_id = subscriptions.subscriber_id
  AND earns_agg.creator_id = subscriptions.subscribed_to_id
  -- livestreams
  LEFT JOIN (
    SELECT
      live_streams_watches.user_id AS user_id,
      live_streams.creator_id AS creator_id,
      SUM(live_streams_watches.duration) AS watch_time_total,
      SUM(live_streams_watches.duration) FILTER (
        WHERE
          live_streams_watches.created_at >= NOW () - INTERVAL '1 month'
      ) AS watch_time_monthly_total,
      SUM(live_streams_watches.points) AS watch_points_total,
      SUM(live_streams_watches.points) FILTER (
        WHERE
          live_streams_watches.created_at >= NOW () - INTERVAL '1 month'
      ) AS watch_points_monthly_total
    FROM
      public.live_streams_watches
      JOIN public.live_streams ON live_streams_watches.live_stream_id = live_streams.id
    GROUP BY
      live_streams_watches.user_id,
      live_streams.creator_id
  ) AS livestreams_agg ON livestreams_agg.user_id = subscriptions.subscriber_id
  AND livestreams_agg.creator_id = subscriptions.subscribed_to_id
  -- achievements
  LEFT JOIN (
    SELECT
      user_achievements.user_id AS user_id,
      achievements.creator_id AS creator_id,
      COUNT(*) AS achievements_count,
      COUNT(*) FILTER (
        WHERE
          user_achievements.created_at >= NOW () - INTERVAL '1 month'
      ) AS achievements_monthly_count
    FROM
      public.user_achievements
      JOIN public.achievements ON user_achievements.achievement_id = achievements.id
    GROUP BY
      user_achievements.user_id,
      achievements.creator_id
  ) AS achievements_agg ON achievements_agg.user_id = subscriptions.subscriber_id
  AND achievements_agg.creator_id = subscriptions.subscribed_to_id
  -- leaderboards
  LEFT JOIN (
    SELECT
      subscriptions.subscriber_id AS user_id,
      subscriptions.subscribed_to_id AS creator_id,
      COUNT(*) AS leaderboards_count,
      COUNT(*) FILTER (
        WHERE
          leaderboards.created_at >= NOW () - INTERVAL '1 month'
      ) AS leaderboards_monthly_count,
      COUNT(*) FILTER (
        WHERE
          leaderboards.started_at <= NOW ()
      ) AS leaderboards_active_count,
      COUNT(*) FILTER (
        WHERE
          leaderboards.ended_at <= NOW ()
      ) AS leaderboards_completed_count
    FROM
      public.leaderboards
      JOIN public.leaderboards_records ON leaderboards.id = leaderboards_records.leaderboard_id
      JOIN public.subscriptions_referrals ON leaderboards_records.subscription_referral_id = subscriptions_referrals.id
      JOIN public.subscriptions ON subscriptions.id = subscriptions_referrals.subscription_id
    GROUP BY
      subscriptions.subscriber_id,
      subscriptions.subscribed_to_id
  ) AS leaderboards_agg ON leaderboards_agg.user_id = subscriptions.subscriber_id
  AND leaderboards_agg.creator_id = subscriptions.subscribed_to_id
  -- challenges
  LEFT JOIN (
    SELECT
      user_challenges.user_id AS user_id,
      stores.owner_id AS creator_id,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
      ) AS challenges_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
      ) AS challenges_wagers_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.created_at >= NOW () - INTERVAL '1 month'
      ) AS challenges_monthly_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.created_at >= NOW () - INTERVAL '1 month'
      ) AS challenges_wagers_monthly_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.status IN ('IN_PROCESS')
      ) AS challenges_active_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.status IN ('IN_PROCESS')
      ) AS challenges_wagers_active_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.status IN ('CAN_REWARD')
      ) AS challenges_pending_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.status IN ('CAN_REWARD')
      ) AS challenges_wagers_pending_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.status IN ('COMPLETED')
      ) AS challenges_completed_count,
      COUNT(*) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.status IN ('COMPLETED')
      ) AS challenges_wagers_completed_count,
      SUM(store_challenges.reward_amount) FILTER (
        WHERE
          challenge_templates.type != 'WAGER'
          AND user_challenges.status IN ('CAN_REWARD')
      ) AS challenges_pending_tokens,
      SUM(store_challenges.reward_amount) FILTER (
        WHERE
          challenge_templates.type = 'WAGER'
          AND user_challenges.status IN ('CAN_REWARD')
      ) AS challenges_wagers_pending_tokens
    FROM
      public.user_challenges
      JOIN public.store_challenges ON user_challenges.store_challenge_id = store_challenges.id
      JOIN public.challenge_templates ON challenge_templates.id = store_challenges.task_template_id
      JOIN public.stores ON store_challenges.store_id = stores.id
    GROUP BY
      user_challenges.user_id,
      stores.owner_id
  ) AS challenges_agg ON challenges_agg.user_id = subscriptions.subscriber_id
  AND challenges_agg.creator_id = subscriptions.subscribed_to_id
  -- raffles
  LEFT JOIN (
    SELECT
      raffle_ticket.user_id AS user_id,
      stores.owner_id AS creator_id,
      COUNT(*) AS raffles_count,
      COUNT(*) FILTER (
        WHERE
          store_raffles.created_at >= NOW () - INTERVAL '1 month'
      ) AS raffles_monthly_count,
      COUNT(*) FILTER (
        WHERE
          store_raffles.start_at <= NOW ()
      ) AS raffles_active_count,
      COUNT(*) FILTER (
        WHERE
          store_raffles.end_at <= NOW ()
      ) AS raffles_completed_count
    FROM
      public.store_raffles
      JOIN public.stores ON store_raffles.store_id = stores.id
      JOIN public.raffle_ticket ON store_raffles.id = raffle_ticket.raffle_id
    GROUP BY
      raffle_ticket.user_id,
      stores.owner_id
  ) AS raffles_agg ON raffles_agg.user_id = subscriptions.subscriber_id
  AND raffles_agg.creator_id = subscriptions.subscribed_to_id
