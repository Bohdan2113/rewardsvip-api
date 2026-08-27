ALTER TABLE "subscriptions"
ADD COLUMN "order" INTEGER;

WITH
  "updated_list" AS (
    SELECT
      "id",
      ROW_NUMBER() OVER (
        PARTITION BY
          "subscriber_id"
        ORDER BY
          "created_at" ASC
      ) as "new_rank"
    FROM
      "subscriptions"
  )
UPDATE "subscriptions"
SET
  "order" = updated_list.new_rank
FROM
  "updated_list"
WHERE
  "subscriptions"."id" = "updated_list"."id";

ALTER TABLE "subscriptions"
ALTER COLUMN "order"
SET
  NOT NULL;
