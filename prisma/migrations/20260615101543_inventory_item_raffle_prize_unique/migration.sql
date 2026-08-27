-- Remove duplicates if exists
DELETE FROM "inventories_items"
WHERE id IN (
  SELECT id FROM (
    SELECT id,
           ROW_NUMBER() OVER (
             PARTITION BY store_raffle_id, user_id
             ORDER BY created_at ASC
           ) AS rn
    FROM "inventories_items"
    WHERE store_raffle_id IS NOT NULL
  ) t
  WHERE rn > 1
);
-- CreateIndex
CREATE UNIQUE INDEX "inventories_items_store_raffle_id_user_id_key" ON "inventories_items"("store_raffle_id", "user_id");
