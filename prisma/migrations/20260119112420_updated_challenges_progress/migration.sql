UPDATE "user_challenges"
SET
  "progress_duration" = 0
WHERE
  "progress_duration" < 0;

UPDATE "user_challenges"
SET
  "progress_amount" = 0
WHERE
  "progress_amount" < 0;
