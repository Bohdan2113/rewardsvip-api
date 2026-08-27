DROP VIEW IF EXISTS creator_statistic;

DROP VIEW IF EXISTS subscriptions_statistics;

DROP VIEW IF EXISTS users_statistics;

ALTER TABLE user_achievements
RENAME COLUMN "user_id" TO "achievement_id";

ALTER TABLE user_achievements
RENAME COLUMN "subscriber_to_id" TO "user_id";

ALTER TABLE subscriptions
RENAME COLUMN "subscriber_to_id" TO "subscribed_to_id";
