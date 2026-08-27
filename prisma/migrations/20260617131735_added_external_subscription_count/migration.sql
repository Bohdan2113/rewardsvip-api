-- AlterTable
ALTER TABLE "users"
ADD COLUMN "subscriptions_external_count" INTEGER NOT NULL DEFAULT 0;

-- CreateIndex
CREATE INDEX "users:subscriptions_external_count:btree" ON "users" ("subscriptions_external_count");

UPDATE "users"
SET
  "subscriptions_external_count" = COALESCE(sub.kick_subs, sub.twitch_subs, 0)
FROM
  (
    SELECT
      "user_id",
      MAX(
        CASE
          WHEN "provider" = 'KICK' THEN "stream_subscribers"
        END
      ) as kick_subs,
      MAX(
        CASE
          WHEN "provider" = 'TWITCH' THEN "stream_subscribers"
        END
      ) as twitch_subs
    FROM
      "users_oauth_tokens"
    WHERE
      "provider" IN ('KICK', 'TWITCH')
    GROUP BY
      "user_id"
  ) sub
WHERE
  "users"."id" = sub."user_id";
