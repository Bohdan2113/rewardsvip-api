DROP VIEW IF EXISTS users_statistics;

CREATE
OR REPLACE VIEW users_statistics AS
SELECT
  -- common
  users.id AS user_id,
  -- subscriptions
  COALESCE(subscriptions_agg.subscriptions_count, 0) AS subscriptions_count,
  COALESCE(subscriptions_agg.subscriptions_monthly_count, 0) AS subscriptions_monthly_count,
  -- earns
  COALESCE(earns_agg.earns_total, 0) AS earns_total,
  COALESCE(earns_agg.earns_monthly_total, 0) AS earns_monthly_total,
  -- wagers
  COALESCE(wagers_agg.wagers_total, 0) AS wagers_total,
  COALESCE(wagers_agg.wagers_monthly_total, 0) AS wagers_monthly_total,
  -- streams
  COALESCE(streams_agg.watch_time_total, 0) AS watch_time_total,
  COALESCE(streams_agg.watch_time_monthly_total, 0) AS watch_time_monthly_total,
  -- achievements
  COALESCE(achievements_agg.achievements_count, 0) AS achievements_count,
  COALESCE(achievements_agg.achievements_monthly_count, 0) AS achievements_monthly_count,
  -- leaderboards
  COALESCE(leaderboards_agg.leaderboards_count, 0) AS leaderboards_count,
  COALESCE(leaderboards_agg.leaderboards_monthly_count, 0) AS leaderboards_monthly_count,
  COALESCE(leaderboards_agg.leaderboards_active_count, 0) AS leaderboards_active_count,
  COALESCE(leaderboards_agg.leaderboards_completed_count, 0) AS leaderboards_completed_count,
  -- challenges
  COALESCE(challenges_agg.challenges_count, 0) AS challenges_count,
  COALESCE(challenges_agg.challenges_monthly_count, 0) AS challenges_monthly_count,
  COALESCE(challenges_agg.challenges_active_count, 0) AS challenges_active_count,
  COALESCE(challenges_agg.challenges_completed_count, 0) AS challenges_completed_count,
  -- raffles
  COALESCE(raffles_agg.raffles_count, 0) AS raffles_count,
  COALESCE(raffles_agg.raffles_monthly_count, 0) AS raffles_monthly_count,
  COALESCE(raffles_agg.raffles_active_count, 0) AS raffles_active_count,
  COALESCE(raffles_agg.raffles_completed_count, 0) AS raffles_completed_count
FROM
  public.users AS users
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
      ) AS earns_total,
      SUM(transactions.amount) FILTER (
        WHERE
          transactions.type = 'CREDIT'
          AND transactions.created_at >= NOW () - INTERVAL '1 month'
      ) AS earns_monthly_total
    FROM
      public.transactions
      JOIN public.wallets ON transactions.wallet_id = wallets.id
    GROUP BY
      wallets.user_id
  ) AS earns_agg ON earns_agg.user_id = users.id
  -- wagers
  LEFT JOIN (
    SELECT
      subscriptions.subscriber_id AS user_id,
      SUM(users_casino_wagers.wagered) AS wagers_total,
      SUM(users_casino_wagers.wagered) FILTER (
        WHERE
          users_casino_wagers.created_at >= NOW () - INTERVAL '1 month'
      ) AS wagers_monthly_total
    FROM
      public.users_casino_wagers
      JOIN public.subscriptions_referrals ON users_casino_wagers.subscription_referral_id = subscriptions_referrals.id
      JOIN public.subscriptions ON subscriptions_referrals.subscription_id = subscriptions.id
    GROUP BY
      subscriptions.subscriber_id
  ) AS wagers_agg ON wagers_agg.user_id = users.id
  -- streams
  LEFT JOIN (
    SELECT
      user_challenges.user_id AS user_id,
      SUM(user_challenges.progress_duration) AS watch_time_total,
      SUM(user_challenges.progress_duration) FILTER (
        WHERE
          user_challenges.created_at >= NOW () - INTERVAL '1 month'
      ) AS watch_time_monthly_total
    FROM
      public.user_challenges
      JOIN public.store_challenges ON store_challenges.id = user_challenges.store_challenge_id
      JOIN public.challenge_templates ON challenge_templates.id = store_challenges.task_template_id
    WHERE
      challenge_templates.type = 'TIME_BASED'
    GROUP BY
      user_challenges.user_id
  ) AS streams_agg ON streams_agg.user_id = users.id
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
          AND leaderboards.ended_at >= NOW ()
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
      COUNT(*) AS challenges_count,
      COUNT(*) FILTER (
        WHERE
          user_challenges.created_at >= NOW () - INTERVAL '1 month'
      ) AS challenges_monthly_count,
      COUNT(*) FILTER (
        WHERE
          user_challenges.status NOT IN ('COMPLETED', 'FAILED')
      ) AS challenges_active_count,
      COUNT(*) FILTER (
        WHERE
          user_challenges.status = 'COMPLETED'
      ) AS challenges_completed_count
    FROM
      public.user_challenges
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
          store_raffles.end_at < NOW ()
      ) AS raffles_completed_count
    FROM
      public.store_raffles
      JOIN public.raffle_ticket ON store_raffles.id = raffle_ticket.raffle_id
    GROUP BY
      raffle_ticket.user_id
  ) AS raffles_agg ON raffles_agg.user_id = users.id;
