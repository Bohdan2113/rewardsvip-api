DROP MATERIALIZED VIEW IF EXISTS creators_statistics;
DROP MATERIALIZED VIEW IF EXISTS users_statistics;
DROP MATERIALIZED VIEW IF EXISTS subscriptions_statistics;

-- Snapshot FK relations before dropping constraints
CREATE TEMP TABLE __fk_columns_snapshot AS
SELECT
  nsp_child.nspname AS child_schema,
  cls_child.relname AS child_table,
  att_child.attname AS child_column,
  nsp_parent.nspname AS parent_schema,
  cls_parent.relname AS parent_table
FROM pg_constraint con
JOIN pg_class cls_child ON cls_child.oid = con.conrelid
JOIN pg_namespace nsp_child ON nsp_child.oid = cls_child.relnamespace
JOIN pg_class cls_parent ON cls_parent.oid = con.confrelid
JOIN pg_namespace nsp_parent ON nsp_parent.oid = cls_parent.relnamespace
JOIN LATERAL unnest(con.conkey) WITH ORDINALITY AS ck(attnum, ord) ON TRUE
JOIN LATERAL unnest(con.confkey) WITH ORDINALITY AS fk(attnum, ord) ON fk.ord = ck.ord
JOIN pg_attribute att_child ON att_child.attrelid = con.conrelid AND att_child.attnum = ck.attnum
JOIN pg_attribute att_parent ON att_parent.attrelid = con.confrelid AND att_parent.attnum = fk.attnum
WHERE con.contype = 'f'
  AND nsp_child.nspname = 'public'
  AND nsp_parent.nspname = 'public'
  AND att_parent.attname = 'id';

-- DropForeignKey
ALTER TABLE "achievements" DROP CONSTRAINT IF EXISTS "achievements_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "casino_providers" DROP CONSTRAINT IF EXISTS "casino_providers_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "challenge_chain_challenges" DROP CONSTRAINT IF EXISTS "challenge_chain_challenges_chain_id_fkey";

-- DropForeignKey
ALTER TABLE "challenge_chain_challenges" DROP CONSTRAINT IF EXISTS "challenge_chain_challenges_challenge_id_fkey";

-- DropForeignKey
ALTER TABLE "challenge_chains" DROP CONSTRAINT IF EXISTS "challenge_chains_store_id_fkey";

-- DropForeignKey
ALTER TABLE "challenge_meta" DROP CONSTRAINT IF EXISTS "challenge_meta_chain_id_fkey";

-- DropForeignKey
ALTER TABLE "challenge_meta" DROP CONSTRAINT IF EXISTS "challenge_meta_store_challenge_id_fkey";

-- DropForeignKey
ALTER TABLE "challenge_meta" DROP CONSTRAINT IF EXISTS "challenge_meta_user_id_fkey";

-- DropForeignKey
ALTER TABLE "challenge_providers" DROP CONSTRAINT IF EXISTS "challenge_providers_casino_provider_id_fkey";

-- DropForeignKey
ALTER TABLE "challenge_settings" DROP CONSTRAINT IF EXISTS "challenge_settings_chain_id_fkey";

-- DropForeignKey
ALTER TABLE "challenge_settings" DROP CONSTRAINT IF EXISTS "challenge_settings_challenge_id_fkey";

-- DropForeignKey
ALTER TABLE "challenge_templates" DROP CONSTRAINT IF EXISTS "challenge_templates_provider_id_fkey";

-- DropForeignKey
ALTER TABLE "creators_settings" DROP CONSTRAINT IF EXISTS "creators_settings_metadata_id_fkey";

-- DropForeignKey
ALTER TABLE "creators_settings" DROP CONSTRAINT IF EXISTS "creators_settings_user_id_fkey";

-- DropForeignKey
ALTER TABLE "events" DROP CONSTRAINT IF EXISTS "events_user_id_fkey";

-- DropForeignKey
ALTER TABLE "faqs" DROP CONSTRAINT IF EXISTS "faqs_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "inventories_items" DROP CONSTRAINT IF EXISTS "inventories_items_store_product_id_fkey";

-- DropForeignKey
ALTER TABLE "inventories_items" DROP CONSTRAINT IF EXISTS "inventories_items_store_raffle_id_fkey";

-- DropForeignKey
ALTER TABLE "inventories_items" DROP CONSTRAINT IF EXISTS "inventories_items_user_id_fkey";

-- DropForeignKey
ALTER TABLE "leaderboard_prizes" DROP CONSTRAINT IF EXISTS "leaderboard_prizes_leaderboard_id_fkey";

-- DropForeignKey
ALTER TABLE "leaderboards" DROP CONSTRAINT IF EXISTS "leaderboards_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "leaderboards" DROP CONSTRAINT IF EXISTS "leaderboards_provider_id_fkey";

-- DropForeignKey
ALTER TABLE "leaderboards_excludes" DROP CONSTRAINT IF EXISTS "leaderboards_excludes_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "leaderboards_excludes" DROP CONSTRAINT IF EXISTS "leaderboards_excludes_leaderboard_id_fkey";

-- DropForeignKey
ALTER TABLE "leaderboards_excludes" DROP CONSTRAINT IF EXISTS "leaderboards_excludes_provider_id_fkey";

-- DropForeignKey
ALTER TABLE "leaderboards_records" DROP CONSTRAINT IF EXISTS "leaderboards_records_leaderboard_id_fkey";

-- DropForeignKey
ALTER TABLE "leaderboards_records" DROP CONSTRAINT IF EXISTS "leaderboards_records_leaderboard_id_order_fkey";

-- DropForeignKey
ALTER TABLE "leaderboards_records" DROP CONSTRAINT IF EXISTS "leaderboards_records_provider_id_fkey";

-- DropForeignKey
ALTER TABLE "leaderboards_records" DROP CONSTRAINT IF EXISTS "leaderboards_records_subscription_referral_id_fkey";

-- DropForeignKey
ALTER TABLE "leaderboards_records" DROP CONSTRAINT IF EXISTS "leaderboards_records_support_ticket_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams" DROP CONSTRAINT IF EXISTS "live_streams_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams" DROP CONSTRAINT IF EXISTS "live_streams_settings_pkey";

-- DropForeignKey
ALTER TABLE "live_streams_bans" DROP CONSTRAINT IF EXISTS "live_streams_bans_user_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_leaderboards_excludes" DROP CONSTRAINT IF EXISTS "live_streams_leaderboards_excludes_leaderboard_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_leaderboards_excludes" DROP CONSTRAINT IF EXISTS "live_streams_leaderboards_excludes_user_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_leaderboards_prizes" DROP CONSTRAINT IF EXISTS "live_streams_leaderboards_prizes_leaderboard_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_leaderboards_records" DROP CONSTRAINT IF EXISTS "live_streams_leaderboards_records_leaderboard_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_leaderboards_records" DROP CONSTRAINT IF EXISTS "live_streams_leaderboards_records_leaderboard_id_order_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_leaderboards_records" DROP CONSTRAINT IF EXISTS "live_streams_leaderboards_records_support_ticket_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_leaderboards_records" DROP CONSTRAINT IF EXISTS "live_streams_leaderboards_records_user_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_messages" DROP CONSTRAINT IF EXISTS "live_streams_messages_sender_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_settings" DROP CONSTRAINT IF EXISTS "live_streams_settings_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "live_streams_watches" DROP CONSTRAINT IF EXISTS "live_streams_watches_user_id_fkey";

-- DropForeignKey
ALTER TABLE "lootbox_identities" DROP CONSTRAINT IF EXISTS "lootbox_identities_lootbox_id_fkey";

-- DropForeignKey
ALTER TABLE "lootbox_items" DROP CONSTRAINT IF EXISTS "lootbox_items_lootbox_id_fkey";

-- DropForeignKey
ALTER TABLE "lootbox_items" DROP CONSTRAINT IF EXISTS "lootbox_items_lootbox_id_lootbox_version_fkey";

-- DropForeignKey
ALTER TABLE "lootbox_items" DROP CONSTRAINT IF EXISTS "lootbox_items_store_product_id_fkey";

-- DropForeignKey
ALTER TABLE "lootbox_open_histories" DROP CONSTRAINT IF EXISTS "lootbox_open_histories_inventory_item_id_fkey";

-- DropForeignKey
ALTER TABLE "lootbox_open_histories" DROP CONSTRAINT IF EXISTS "lootbox_open_histories_lootbox_id_lootbox_version_fkey";

-- DropForeignKey
ALTER TABLE "lootbox_open_histories" DROP CONSTRAINT IF EXISTS "lootbox_open_histories_lootbox_id_lootbox_version_store_pr_fkey";

-- DropForeignKey
ALTER TABLE "lootbox_open_histories" DROP CONSTRAINT IF EXISTS "lootbox_open_histories_store_product_id_fkey";

-- DropForeignKey
ALTER TABLE "lootbox_open_histories" DROP CONSTRAINT IF EXISTS "lootbox_open_histories_transaction_id_fkey";

-- DropForeignKey
ALTER TABLE "lootbox_open_histories" DROP CONSTRAINT IF EXISTS "lootbox_open_histories_user_id_fkey";

-- DropForeignKey
ALTER TABLE "lootboxes" DROP CONSTRAINT IF EXISTS "lootboxes_user_id_fkey";

-- DropForeignKey
ALTER TABLE "lootboxes_favorites" DROP CONSTRAINT IF EXISTS "lootboxes_favorites_lootbox_id_fkey";

-- DropForeignKey
ALTER TABLE "lootboxes_favorites" DROP CONSTRAINT IF EXISTS "lootboxes_favorites_user_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_challenge_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_challenge_progress_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_event_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_leaderboard_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_lootbox_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_offer_exclusive_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_raffle_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_store_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_store_product_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_subscription_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_transaction_id_fkey";

-- DropForeignKey
ALTER TABLE "notifications" DROP CONSTRAINT IF EXISTS "notifications_user_id_fkey";

-- DropForeignKey
ALTER TABLE "offer_platforms" DROP CONSTRAINT IF EXISTS "offer_platforms_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "offers_exclusive" DROP CONSTRAINT IF EXISTS "offers_exclusive_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "product-order" DROP CONSTRAINT IF EXISTS "product-order_inventory_item_id_fkey";

-- DropForeignKey
ALTER TABLE "product-order" DROP CONSTRAINT IF EXISTS "product-order_product_id_fkey";

-- DropForeignKey
ALTER TABLE "product-order" DROP CONSTRAINT IF EXISTS "product-order_support_ticket_id_fkey";

-- DropForeignKey
ALTER TABLE "product-order" DROP CONSTRAINT IF EXISTS "product-order_user_id_fkey";

-- DropForeignKey
ALTER TABLE "raffle_ticket" DROP CONSTRAINT IF EXISTS "raffle_ticket_raffle_id_fkey";

-- DropForeignKey
ALTER TABLE "raffle_ticket" DROP CONSTRAINT IF EXISTS "raffle_ticket_user_id_fkey";

-- DropForeignKey
ALTER TABLE "staffs" DROP CONSTRAINT IF EXISTS "staffs_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "staffs" DROP CONSTRAINT IF EXISTS "staffs_member_id_fkey";

-- DropForeignKey
ALTER TABLE "store_category" DROP CONSTRAINT IF EXISTS "store_category_store_id_fkey";

-- DropForeignKey
ALTER TABLE "store_challenges" DROP CONSTRAINT IF EXISTS "store_challenges_achievements_id_fkey";

-- DropForeignKey
ALTER TABLE "store_challenges" DROP CONSTRAINT IF EXISTS "store_challenges_store_id_fkey";

-- DropForeignKey
ALTER TABLE "store_challenges" DROP CONSTRAINT IF EXISTS "store_challenges_task_template_id_fkey";

-- DropForeignKey
ALTER TABLE "store_product_favorites" DROP CONSTRAINT IF EXISTS "store_product_favorites_store_product_id_fkey";

-- DropForeignKey
ALTER TABLE "store_product_favorites" DROP CONSTRAINT IF EXISTS "store_product_favorites_user_id_fkey";

-- DropForeignKey
ALTER TABLE "store_products" DROP CONSTRAINT IF EXISTS "store_products_category_id_fkey";

-- DropForeignKey
ALTER TABLE "store_products" DROP CONSTRAINT IF EXISTS "store_products_store_id_fkey";

-- DropForeignKey
ALTER TABLE "store_raffles" DROP CONSTRAINT IF EXISTS "store_raffles_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "store_raffles" DROP CONSTRAINT IF EXISTS "store_raffles_prize_id_fkey";

-- DropForeignKey
ALTER TABLE "store_raffles" DROP CONSTRAINT IF EXISTS "store_raffles_store_id_fkey";

-- DropForeignKey
ALTER TABLE "stores" DROP CONSTRAINT IF EXISTS "stores_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "subscriptions" DROP CONSTRAINT IF EXISTS "subscriptions_subscribed_to_id_fkey";

-- DropForeignKey
ALTER TABLE "subscriptions" DROP CONSTRAINT IF EXISTS "subscriptions_subscriber_id_fkey";

-- DropForeignKey
ALTER TABLE "subscriptions_referrals" DROP CONSTRAINT IF EXISTS "subscriptions_referrals_provider_id_fkey";

-- DropForeignKey
ALTER TABLE "subscriptions_referrals" DROP CONSTRAINT IF EXISTS "subscriptions_referrals_subscription_id_fkey";

-- DropForeignKey
ALTER TABLE "support_ticket_categories" DROP CONSTRAINT IF EXISTS "support_ticket_categories_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "support_tickets" DROP CONSTRAINT IF EXISTS "support_tickets_assigned_admin_id_fkey";

-- DropForeignKey
ALTER TABLE "support_tickets" DROP CONSTRAINT IF EXISTS "support_tickets_assigned_staff_id_fkey";

-- DropForeignKey
ALTER TABLE "support_tickets" DROP CONSTRAINT IF EXISTS "support_tickets_category_id_fkey";

-- DropForeignKey
ALTER TABLE "support_tickets" DROP CONSTRAINT IF EXISTS "support_tickets_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "support_tickets" DROP CONSTRAINT IF EXISTS "support_tickets_user_id_fkey";

-- DropForeignKey
ALTER TABLE "support_tickets_messages" DROP CONSTRAINT IF EXISTS "support_tickets_messages_replied_message_id_fkey";

-- DropForeignKey
ALTER TABLE "support_tickets_messages" DROP CONSTRAINT IF EXISTS "support_tickets_messages_sender_id_fkey";

-- DropForeignKey
ALTER TABLE "support_tickets_messages" DROP CONSTRAINT IF EXISTS "support_tickets_messages_ticket_id_fkey";

-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT IF EXISTS "transactions_casino_wager_id_fkey";

-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT IF EXISTS "transactions_inventory_item_id_fkey";

-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT IF EXISTS "transactions_leaderboard_record_id_fkey";

-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT IF EXISTS "transactions_original_transaction_id_fkey";

-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT IF EXISTS "transactions_raffle_id_fkey";

-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT IF EXISTS "transactions_user_challenge_progress_id_fkey";

-- DropForeignKey
ALTER TABLE "transactions" DROP CONSTRAINT IF EXISTS "transactions_wallet_id_fkey";

-- DropForeignKey
ALTER TABLE "user_achievements" DROP CONSTRAINT IF EXISTS "user_achievements_achievement_id_fkey";

-- DropForeignKey
ALTER TABLE "user_achievements" DROP CONSTRAINT IF EXISTS "user_achievements_user_id_fkey";

-- DropForeignKey
ALTER TABLE "user_challenges" DROP CONSTRAINT IF EXISTS "user_challenges_store_challenge_id_fkey";

-- DropForeignKey
ALTER TABLE "user_challenges" DROP CONSTRAINT IF EXISTS "user_challenges_support_ticket_id_fkey";

-- DropForeignKey
ALTER TABLE "user_challenges" DROP CONSTRAINT IF EXISTS "user_challenges_user_id_fkey";

-- DropForeignKey
ALTER TABLE "user_challenges" DROP CONSTRAINT IF EXISTS "user_challenges_wallet_id_fkey";

-- DropForeignKey
ALTER TABLE "users_casino_connections" DROP CONSTRAINT IF EXISTS "users_casino_connections_provider_id_fkey";

-- DropForeignKey
ALTER TABLE "users_casino_connections" DROP CONSTRAINT IF EXISTS "users_casino_connections_user_id_fkey";

-- DropForeignKey
ALTER TABLE "users_casino_wagers" DROP CONSTRAINT IF EXISTS "users_casino_wagers_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "users_casino_wagers" DROP CONSTRAINT IF EXISTS "users_casino_wagers_provider_id_fkey";

-- DropForeignKey
ALTER TABLE "users_casino_wagers" DROP CONSTRAINT IF EXISTS "users_casino_wagers_subscription_referral_id_fkey";

-- DropForeignKey
ALTER TABLE "users_notes" DROP CONSTRAINT IF EXISTS "users_notes_staff_id_fkey";

-- DropForeignKey
ALTER TABLE "users_notes" DROP CONSTRAINT IF EXISTS "users_notes_subscription_id_fkey";

-- DropForeignKey
ALTER TABLE "users_notes" DROP CONSTRAINT IF EXISTS "users_notes_user_id_fkey";

-- DropForeignKey
ALTER TABLE "users_oauth_tokens" DROP CONSTRAINT IF EXISTS "users_oauth_tokens_user_id_fkey";

-- DropForeignKey
ALTER TABLE "users_sessions" DROP CONSTRAINT IF EXISTS "users_sessions_user_id_fkey";

-- DropForeignKey
ALTER TABLE "waitlist" DROP CONSTRAINT IF EXISTS "waitlist_user_id_fkey";

-- DropForeignKey
ALTER TABLE "wallet_creator_settings" DROP CONSTRAINT IF EXISTS "wallet_creator_settings_store_id_fkey";

-- DropForeignKey
ALTER TABLE "wallet_reset_log" DROP CONSTRAINT IF EXISTS "wallet_reset_log_wallet_creator_settings_id_fkey";

-- DropForeignKey
ALTER TABLE "wallets" DROP CONSTRAINT IF EXISTS "wallets_store_id_fkey";

-- DropForeignKey
ALTER TABLE "wallets" DROP CONSTRAINT IF EXISTS "wallets_user_id_fkey";

-- In-place optimized migration: INT -> TEXT -> UUID with deterministic seed map

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TEMP TABLE __seed_map (
  table_name text NOT NULL,
  old_id text NOT NULL,
  new_id text NOT NULL,
  PRIMARY KEY (table_name, old_id)
) ON COMMIT DROP;

INSERT INTO __seed_map(table_name, old_id, new_id) VALUES
  ('users', '1', '143fe6ac-c505-4a85-a055-e02665f0fce3'),
  ('stores', '1', 'fc40ac64-72cb-401c-815e-a66409ed8084'),
  ('stores', '2', '7746a05c-b194-4bb0-93cf-39fac4bec6b7'),
  ('casino_providers', '1', 'c8fb4a4c-9f4b-45f4-87e7-b0a9124df6a2'),
  ('casino_providers', '2', '0ec22c2e-bf07-45e7-b559-8b2f18583665'),
  ('casino_providers', '3', '482d1c3f-5b8c-4c43-a6d0-0b1e6aacbd08'),
  ('casino_providers', '4', 'e651f859-8980-424f-8022-601e0faea85f'),
  ('casino_providers', '5', '66305331-1106-49b6-ab67-5a51e3324aef'),
  ('casino_providers', '6', 'a54bf266-fd5b-4dff-bd36-20456a58e4b6'),
  ('casino_providers', '7', '79680bfd-9f54-4cd9-a960-99a922781b8f'),
  ('casino_providers', '8', 'e709b2f6-2abf-422f-9725-c033936eeede'),
  ('casino_providers', '9', '8d4e5b1c-c35e-4a2c-bdc0-1c7dbad6eae3'),
  ('casino_providers', '10', 'dc26ac16-6643-4ad0-8c2c-1bd68b03710a'),
  ('casino_providers', '11', '6b6ab356-66fb-4680-b5fd-a7039c4afc0a'),
  ('casino_providers', '12', '1a4b9997-c688-4e01-9722-78e1da8cb83f'),
  ('casino_providers', '13', '79626ee9-908d-4aae-b9b4-6010184110a4'),
  ('casino_providers', '14', '3c36ff1d-4988-4268-8a2b-909886b5e110'),
  ('casino_providers', '15', 'd38916fc-39c4-421a-b7de-711a53b43d09'),
  ('casino_providers', '16', '8c2306b3-34f2-4d21-b692-be948fcbc201'),
  ('casino_providers', '17', '3f1e4824-2eea-4d10-a313-06da4411ff29'),
  ('casino_providers', '18', '43d2516c-e2ba-417a-9df8-69fa2f2022fb'),
  ('casino_providers', '19', '27973d47-48bc-495b-83ea-507b38c2b1bf'),
  ('casino_providers', '20', '6e8fed29-03d0-4d14-b47b-25bc1eec61f9'),
  ('casino_providers', '21', 'ca083076-c9da-44e0-b92c-d0121ccfbb6b'),
  ('casino_providers', '22', '6171f465-3597-49af-a6f0-e3823cc4a534'),
  ('casino_providers', '23', '64956791-be51-4172-a743-78bf1282e965'),
  ('casino_providers', '24', 'a98f78b4-b1ce-4ab2-a628-782dcc5eecba'),
  ('casino_providers', '25', '7536162b-85f8-4c45-9d94-f76304ffb17b'),
  ('casino_providers', '26', 'fd21bf8f-ce63-4c7f-ab16-61b8c6f164e5'),
  ('casino_providers', '27', '90d9a02a-27ef-4ed7-af24-c68f4b38db92'),
  ('challenge_providers', '1', 'd8e703d1-9d73-41ed-a396-f6e81b314583'),
  ('challenge_providers', '2', 'f6dde1db-2028-48b0-b10e-4145c170f1e4'),
  ('challenge_providers', '3', 'd662c69a-3e4a-42aa-aabe-cee032fb8e22'),
  ('challenge_providers', '4', '5b457372-68ac-4c92-bfef-ce5fd80a19e7'),
  ('challenge_providers', '5', '90f8e532-b46e-4cb6-80f1-3d42cdcd8ab2'),
  ('challenge_providers', '6', 'e98a58d6-6d7d-44f5-ba5b-122d606a6143'),
  ('challenge_providers', '7', '092b82a4-f23a-408d-ba57-11515a9c43d0'),
  ('challenge_providers', '8', 'a7a5524d-20aa-405c-9199-a3203eb01a2c'),
  ('challenge_providers', '9', '08b0f445-e4da-4e80-83c2-c96f60b0e2b2'),
  ('challenge_providers', '10', '16ddf3a8-dac7-4aca-a7d7-cce65ac8643c'),
  ('challenge_providers', '11', '1c4e6ddc-d6c9-4e58-a808-2b22b476a310'),
  ('challenge_providers', '12', '1fa939ff-50d6-46e3-aa2a-2d7b471ca8c2'),
  ('challenge_providers', '13', '0ac4bbdc-ff93-4809-a036-b9982e6eb69b'),
  ('challenge_providers', '14', '129ac21b-1832-4fd6-8706-bd1ea41abede'),
  ('challenge_providers', '15', 'c1061239-21ca-49cd-8f11-ce14c2a3e61a'),
  ('challenge_providers', '16', 'a59f35fc-11fc-402b-a2d8-5f2ec9347ef0'),
  ('challenge_providers', '17', '525958e9-c4c0-4c83-95f6-0ca54961c95a'),
  ('challenge_providers', '18', '6692e984-1f09-436d-9ade-e21f3092c047'),
  ('challenge_providers', '19', '7a46a497-1f7a-4e4c-9c46-8001c1e64e61'),
  ('challenge_providers', '20', 'b3ec2cf4-0bb4-40f2-8ab7-c0f3ba85682a'),
  ('challenge_providers', '21', 'f109c2c7-ddcf-46c8-a9e8-1af69a7b6e80'),
  ('challenge_providers', '22', 'c1f5777b-d7a5-4fae-a73a-7af9f8e4e92a'),
  ('challenge_providers', '23', '7766f0c5-1064-4f3a-8e96-7f29468d0423'),
  ('challenge_providers', '24', '727c5489-0574-4da3-a070-2125d828610b'),
  ('challenge_providers', '25', '1edb8fab-7a80-4b58-bf62-44703a4d2fb8'),
  ('challenge_providers', '26', '17b5871f-1266-4f87-9497-11da9d19653f'),
  ('challenge_providers', '27', '0ea5c454-2009-404c-8217-21556a95792f'),
  ('challenge_providers', '28', '19ce12fb-f745-46f5-ad48-ebb099396c6e'),
  ('challenge_providers', '29', 'f2e9b508-abd5-4d87-bed5-f813519c5a6e'),
  ('challenge_templates', '1', 'd715022a-f972-4e9c-b703-2f1ef03545cd'),
  ('challenge_templates', '2', '57bbf773-a698-46a0-a9af-21ffe2a25c58'),
  ('challenge_templates', '3', '883ea745-ab99-48c5-9114-e8bc636c10bc'),
  ('challenge_templates', '4', 'a7c33df2-e80e-4eee-9b38-23a522048762'),
  ('challenge_templates', '5', 'd7769055-626f-459a-9a64-1c92092ec14a'),
  ('challenge_templates', '6', '364374f0-ae83-4832-8b76-09624d3f53d8'),
  ('challenge_templates', '7', '117ac618-f40e-41ff-a6cb-ff2a73f966ed'),
  ('challenge_templates', '8', 'c49f55ca-ea1a-4897-809e-5201df78cc5e'),
  ('challenge_templates', '9', 'c3f84617-aec7-4912-a000-06891a894ab6'),
  ('challenge_templates', '10', '75d7bbdc-d32f-45fa-a6b6-2f166c3858f2'),
  ('challenge_templates', '11', '16badb67-f18b-4365-a06e-66fa7681083e'),
  ('challenge_templates', '12', '18396a2a-62a9-43f0-8332-8b6ad5ba208a'),
  ('challenge_templates', '13', '0fed81c8-8790-43a5-88a2-639e3bf133f6'),
  ('challenge_templates', '14', '489fc5a1-aedf-475f-a6d1-39208e4ebb42'),
  ('challenge_templates', '15', '53a154d7-6222-46be-a7ef-f82151484c15'),
  ('challenge_templates', '16', '26d2b61b-5fa0-4368-b74d-e0d1555c1f1f'),
  ('challenge_templates', '17', 'c548eade-477c-45ec-86de-a774d7bb6ef9'),
  ('challenge_templates', '18', 'a9c910c5-e0ce-4253-b620-95872fc3c4f9'),
  ('challenge_templates', '19', '56f17127-7785-45de-9dfb-54355f889ebf'),
  ('challenge_templates', '20', '35930381-d219-468c-b8f7-20a40ba99579'),
  ('challenge_templates', '21', 'fcec02c8-2688-44c5-94c7-c925d1b36c98'),
  ('challenge_templates', '22', 'cdcedaea-7d9e-4a11-bc1f-afe95d99ad9b'),
  ('challenge_templates', '23', '76bda6ff-c13d-41c2-939b-5928db2cb17d'),
  ('challenge_templates', '24', 'c81f273c-2d37-4453-ac90-5faf5a780cd2'),
  ('challenge_templates', '25', 'd8dbeb6f-eb74-41b0-ace2-3cfcbfa397fb'),
  ('challenge_templates', '26', '8e796bae-0c50-455a-b63a-f469fe01a955'),
  ('challenge_templates', '27', 'c70343ee-92f6-4343-a08c-2472e0ca81b8'),
  ('challenge_templates', '28', '04c8805b-ec67-4788-979d-071c756e6ab6'),
  ('challenge_templates', '29', '2fd9ff34-9555-4080-b83c-8501274c058e'),
  ('challenge_templates', '30', 'f249a96e-972c-4f61-a42a-f9628b7c948d'),
  ('challenge_templates', '31', '05399dd4-7ec5-429a-b42a-2b709754e64e'),
  ('challenge_templates', '32', '92a1f126-b52f-40fc-a05c-66d0ccca87d7'),
  ('challenge_templates', '33', '52c42645-3b08-48da-b3a2-503c7e36a94e'),
  ('challenge_templates', '34', '293f9a65-810f-46b9-ad8d-ac8001ae17b0'),
  ('challenge_templates', '35', 'bd9b7d8b-045d-42db-bcb5-f586849fd093'),
  ('challenge_templates', '36', 'f369aa64-8740-4b35-931b-b7e7c5c097d0'),
  ('challenge_templates', '37', '2a1e4bfa-6907-49d3-921f-3653322dd5f6'),
  ('challenge_templates', '38', '7930f715-d4fe-4ce4-a795-73744dfa0e94'),
  ('challenge_templates', '39', '476486a7-75be-420d-a0f2-7960468d566d'),
  ('challenge_templates', '40', '4b474c57-84f9-463a-b00d-bc6d018f7939'),
  ('challenge_templates', '41', '1fb292fc-54ac-4f9d-ba74-34ba5aee6753'),
  ('challenge_templates', '42', 'ff5177a1-23c2-4417-b0f3-26624792edee'),
  ('challenge_templates', '43', '1ce32dfe-708f-4831-b14f-fc85e7046412'),
  ('challenge_templates', '44', '94d67004-7123-444f-b1a5-0a0de514d001'),
  ('challenge_templates', '45', 'b32b446f-83bd-4cb3-95a8-af22a8d44848'),
  ('challenge_templates', '46', 'fc17e99c-bd52-4e15-8649-9cd7dbaefb3d'),
  ('challenge_templates', '47', 'e391d182-f380-4cdb-819a-3c981266a273'),
  ('challenge_templates', '48', 'a7469add-a027-42b0-bb28-a86d6b7eb61f'),
  ('challenge_templates', '49', '400ea8a9-2680-450f-b2e7-a1c8974b6821'),
  ('challenge_templates', '50', '9ae1f15d-48a5-4047-895c-fcee8e25db7f'),
  ('challenge_templates', '51', '67e152f6-d1e7-4ecc-96d7-31f90ed22e39'),
  ('challenge_templates', '52', '8b49235b-6a16-4f4f-a167-2ae13b679594'),
  ('challenge_templates', '53', 'd16c32b7-d9ae-4b38-8f84-8b0415d4a381'),
  ('challenge_templates', '54', 'f20da049-b6ac-4a35-afd7-dc413c8693d9'),
  ('challenge_templates', '55', 'd54a2cfb-d5f8-4b5a-a90f-863aab25bea0'),
  ('live_streams_leaderboards', '1', '599573eb-e17b-427b-9468-821f90dcb678'),
  ('live_streams_leaderboards', '2', '668e9799-d056-40f3-a0d2-7c674020dde1'),
  ('live_streams_leaderboards', '3', '2a7b4aa2-f9c7-4356-9db9-e77d53fa4bee'),
  ('wallets', '1', '3a16ff9a-35e9-452d-99ec-7e67a9bfeec6'),
  ('wallets', '2', '37112b9e-0596-49b2-b8fe-b612c553446f');

CREATE TEMP TABLE __legacy_columns AS
SELECT c.table_schema, c.table_name, c.column_name, c.column_default
FROM information_schema.columns c
WHERE c.table_schema = 'public'
  AND c.data_type IN ('smallint', 'integer', 'bigint')
  AND (c.column_name = 'id' OR c.column_name LIKE '%\_id' ESCAPE '\');

DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT table_schema, table_name, column_name FROM __legacy_columns WHERE column_default IS NOT NULL LOOP
    EXECUTE format('ALTER TABLE %I.%I ALTER COLUMN %I DROP DEFAULT', r.table_schema, r.table_name, r.column_name);
  END LOOP;
END $$;

DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT table_schema, table_name, column_name FROM __legacy_columns LOOP
    EXECUTE format('ALTER TABLE %I.%I ALTER COLUMN %I TYPE text USING %I::text', r.table_schema, r.table_name, r.column_name, r.column_name);
  END LOOP;
END $$;

CREATE TEMP TABLE __id_tables AS
SELECT c.table_schema, c.table_name
FROM information_schema.columns c
WHERE c.table_schema = 'public'
  AND c.column_name = 'id'
  AND c.data_type = 'text';

CREATE TEMP TABLE __id_map (
  table_name text NOT NULL,
  old_id text NOT NULL,
  new_id text NOT NULL,
  PRIMARY KEY (table_name, old_id)
) ON COMMIT DROP;

DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT table_name FROM __id_tables LOOP
    EXECUTE format(
      'INSERT INTO __id_map(table_name, old_id, new_id)
       SELECT %L, t.id, COALESCE(sm.new_id, gen_random_uuid()::text)
       FROM %I.%I t
       LEFT JOIN __seed_map sm ON sm.table_name = %L AND sm.old_id = t.id
       WHERE t.id IS NOT NULL',
      r.table_name, 'public', r.table_name, r.table_name
    );
  END LOOP;
END $$;

DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT table_schema, table_name FROM __id_tables LOOP
    EXECUTE format(
      'UPDATE %I.%I t
          SET id = m.new_id
         FROM __id_map m
        WHERE m.table_name = %L
          AND t.id = m.old_id',
      r.table_schema, r.table_name, r.table_name
    );
  END LOOP;
END $$;

-- Ensure lootbox domain keeps a consistent ID mapping.
-- These tables can reference lootbox_id via composite keys, so they must
-- follow the same mapping as lootboxes.id before TEXT -> UUID conversion.
UPDATE "lootbox_identities" li
SET "lootbox_id" = m.new_id
FROM __id_map m
WHERE m.table_name = 'lootboxes'
  AND li."lootbox_id" = m.old_id;

UPDATE "lootbox_items" li
SET "lootbox_id" = m.new_id
FROM __id_map m
WHERE m.table_name = 'lootboxes'
  AND li."lootbox_id" = m.old_id;

UPDATE "lootbox_open_histories" loh
SET "lootbox_id" = m.new_id
FROM __id_map m
WHERE m.table_name = 'lootboxes'
  AND loh."lootbox_id" = m.old_id;

DO $$
DECLARE r RECORD;
DECLARE dtype text;
BEGIN
  FOR r IN
    SELECT DISTINCT child_schema, child_table, child_column, parent_table
    FROM __fk_columns_snapshot
  LOOP
    SELECT data_type INTO dtype
    FROM information_schema.columns
    WHERE table_schema = r.child_schema
      AND table_name = r.child_table
      AND column_name = r.child_column;

    IF dtype = 'text' THEN
      EXECUTE format(
        'UPDATE %I.%I c
            SET %I = m.new_id
           FROM __id_map m
          WHERE m.table_name = %L
            AND c.%I = m.old_id',
        r.child_schema, r.child_table, r.child_column, r.parent_table, r.child_column
      );
    END IF;
  END LOOP;
END $$;

DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT table_schema, table_name FROM __id_tables LOOP
    EXECUTE format('ALTER TABLE %I.%I ALTER COLUMN id TYPE uuid USING id::uuid', r.table_schema, r.table_name);
  END LOOP;
END $$;

DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN
    SELECT DISTINCT lc.table_schema, lc.table_name, lc.column_name
    FROM __legacy_columns lc
  LOOP
    IF r.column_name = 'id' THEN
      CONTINUE;
    END IF;

    IF NOT (r.column_name LIKE '%\_id' ESCAPE '\') THEN
      CONTINUE;
    END IF;

    IF EXISTS (
      SELECT 1
      FROM information_schema.columns c
      WHERE c.table_schema = r.table_schema
        AND c.table_name = r.table_name
        AND c.column_name = r.column_name
        AND c.data_type = 'text'
    ) THEN
      EXECUTE format(
        'ALTER TABLE %I.%I ALTER COLUMN %I TYPE uuid USING %I::uuid',
        r.table_schema,
        r.table_name,
        r.column_name,
        r.column_name
      );
    END IF;
  END LOOP;
END $$;

-- AddForeignKey
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_achievement_id_fkey" FOREIGN KEY ("achievement_id") REFERENCES "achievements"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "achievements" ADD CONSTRAINT "achievements_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "casino_providers" ADD CONSTRAINT "casino_providers_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_chain_challenges" ADD CONSTRAINT "challenge_chain_challenges_chain_id_fkey" FOREIGN KEY ("chain_id") REFERENCES "challenge_chains"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_chain_challenges" ADD CONSTRAINT "challenge_chain_challenges_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "store_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_chains" ADD CONSTRAINT "challenge_chains_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_meta" ADD CONSTRAINT "challenge_meta_chain_id_fkey" FOREIGN KEY ("chain_id") REFERENCES "challenge_chains"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_meta" ADD CONSTRAINT "challenge_meta_store_challenge_id_fkey" FOREIGN KEY ("store_challenge_id") REFERENCES "store_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_meta" ADD CONSTRAINT "challenge_meta_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_providers" ADD CONSTRAINT "challenge_providers_casino_provider_id_fkey" FOREIGN KEY ("casino_provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_settings" ADD CONSTRAINT "challenge_settings_chain_id_fkey" FOREIGN KEY ("chain_id") REFERENCES "challenge_chains"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_settings" ADD CONSTRAINT "challenge_settings_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "store_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_templates" ADD CONSTRAINT "challenge_templates_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "challenge_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creators_settings" ADD CONSTRAINT "creators_settings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "creators_settings" ADD CONSTRAINT "creators_settings_metadata_id_fkey" FOREIGN KEY ("metadata_id") REFERENCES "creators_settings_metadata"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "staffs" ADD CONSTRAINT "staffs_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "staffs" ADD CONSTRAINT "staffs_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "faqs" ADD CONSTRAINT "faqs_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventories_items" ADD CONSTRAINT "inventories_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventories_items" ADD CONSTRAINT "inventories_items_store_product_id_fkey" FOREIGN KEY ("store_product_id") REFERENCES "store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "inventories_items" ADD CONSTRAINT "inventories_items_store_raffle_id_fkey" FOREIGN KEY ("store_raffle_id") REFERENCES "store_raffles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_excludes" ADD CONSTRAINT "leaderboards_excludes_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_excludes" ADD CONSTRAINT "leaderboards_excludes_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_excludes" ADD CONSTRAINT "leaderboards_excludes_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboard_prizes" ADD CONSTRAINT "leaderboard_prizes_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_records" ADD CONSTRAINT "leaderboards_records_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_records" ADD CONSTRAINT "leaderboards_records_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_records" ADD CONSTRAINT "leaderboards_records_subscription_referral_id_fkey" FOREIGN KEY ("subscription_referral_id") REFERENCES "subscriptions_referrals"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_records" ADD CONSTRAINT "leaderboards_records_support_ticket_id_fkey" FOREIGN KEY ("support_ticket_id") REFERENCES "support_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards_records" ADD CONSTRAINT "leaderboards_records_leaderboard_id_order_fkey" FOREIGN KEY ("leaderboard_id", "order") REFERENCES "leaderboard_prizes"("leaderboard_id", "order") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards" ADD CONSTRAINT "leaderboards_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "leaderboards" ADD CONSTRAINT "leaderboards_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_bans" ADD CONSTRAINT "live_streams_bans_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_excludes" ADD CONSTRAINT "live_streams_leaderboards_excludes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_excludes" ADD CONSTRAINT "live_streams_leaderboards_excludes_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "live_streams_leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_prizes" ADD CONSTRAINT "live_streams_leaderboards_prizes_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "live_streams_leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_records" ADD CONSTRAINT "live_streams_leaderboards_records_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "live_streams_leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_records" ADD CONSTRAINT "live_streams_leaderboards_records_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_records" ADD CONSTRAINT "live_streams_leaderboards_records_leaderboard_id_order_fkey" FOREIGN KEY ("leaderboard_id", "order") REFERENCES "live_streams_leaderboards_prizes"("leaderboard_id", "order") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_leaderboards_records" ADD CONSTRAINT "live_streams_leaderboards_records_support_ticket_id_fkey" FOREIGN KEY ("support_ticket_id") REFERENCES "support_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_messages" ADD CONSTRAINT "live_streams_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_settings" ADD CONSTRAINT "live_streams_settings_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_watches" ADD CONSTRAINT "live_streams_watches_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams" ADD CONSTRAINT "live_streams_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams" ADD CONSTRAINT "live_streams_settings_pkey" FOREIGN KEY ("creator_id") REFERENCES "live_streams_settings"("creator_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootboxes_favorites" ADD CONSTRAINT "lootboxes_favorites_lootbox_id_fkey" FOREIGN KEY ("lootbox_id") REFERENCES "lootboxes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootboxes_favorites" ADD CONSTRAINT "lootboxes_favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootbox_identities" ADD CONSTRAINT "lootbox_identities_lootbox_id_fkey" FOREIGN KEY ("lootbox_id") REFERENCES "lootboxes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootbox_items" ADD CONSTRAINT "lootbox_items_lootbox_id_fkey" FOREIGN KEY ("lootbox_id") REFERENCES "lootboxes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootbox_items" ADD CONSTRAINT "lootbox_items_store_product_id_fkey" FOREIGN KEY ("store_product_id") REFERENCES "store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootbox_items" ADD CONSTRAINT "lootbox_items_lootbox_id_lootbox_version_fkey" FOREIGN KEY ("lootbox_id", "lootbox_version") REFERENCES "lootbox_identities"("lootbox_id", "lootbox_version") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_store_product_id_fkey" FOREIGN KEY ("store_product_id") REFERENCES "store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_inventory_item_id_fkey" FOREIGN KEY ("inventory_item_id") REFERENCES "inventories_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_lootbox_id_lootbox_version_fkey" FOREIGN KEY ("lootbox_id", "lootbox_version") REFERENCES "lootbox_identities"("lootbox_id", "lootbox_version") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_lootbox_id_lootbox_version_store_pr_fkey" FOREIGN KEY ("lootbox_id", "lootbox_version", "store_product_id") REFERENCES "lootbox_items"("lootbox_id", "lootbox_version", "store_product_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lootboxes" ADD CONSTRAINT "lootboxes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_leaderboard_id_fkey" FOREIGN KEY ("leaderboard_id") REFERENCES "leaderboards"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_raffle_id_fkey" FOREIGN KEY ("raffle_id") REFERENCES "store_raffles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "store_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_challenge_progress_id_fkey" FOREIGN KEY ("challenge_progress_id") REFERENCES "user_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_store_product_id_fkey" FOREIGN KEY ("store_product_id") REFERENCES "store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_lootbox_id_fkey" FOREIGN KEY ("lootbox_id") REFERENCES "lootboxes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "subscriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_transaction_id_fkey" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_offer_exclusive_id_fkey" FOREIGN KEY ("offer_exclusive_id") REFERENCES "offers_exclusive"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offers_exclusive" ADD CONSTRAINT "offers_exclusive_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "offer_platforms" ADD CONSTRAINT "offer_platforms_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product-order" ADD CONSTRAINT "product-order_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product-order" ADD CONSTRAINT "product-order_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product-order" ADD CONSTRAINT "product-order_inventory_item_id_fkey" FOREIGN KEY ("inventory_item_id") REFERENCES "inventories_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product-order" ADD CONSTRAINT "product-order_support_ticket_id_fkey" FOREIGN KEY ("support_ticket_id") REFERENCES "support_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "raffle_ticket" ADD CONSTRAINT "raffle_ticket_raffle_id_fkey" FOREIGN KEY ("raffle_id") REFERENCES "store_raffles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "raffle_ticket" ADD CONSTRAINT "raffle_ticket_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_category" ADD CONSTRAINT "store_category_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_challenges" ADD CONSTRAINT "store_challenges_task_template_id_fkey" FOREIGN KEY ("task_template_id") REFERENCES "challenge_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_challenges" ADD CONSTRAINT "store_challenges_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_challenges" ADD CONSTRAINT "store_challenges_achievements_id_fkey" FOREIGN KEY ("achievements_id") REFERENCES "achievements"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_product_favorites" ADD CONSTRAINT "store_product_favorites_store_product_id_fkey" FOREIGN KEY ("store_product_id") REFERENCES "store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_product_favorites" ADD CONSTRAINT "store_product_favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_products" ADD CONSTRAINT "store_products_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_products" ADD CONSTRAINT "store_products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "store_category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_raffles" ADD CONSTRAINT "store_raffles_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_raffles" ADD CONSTRAINT "store_raffles_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_raffles" ADD CONSTRAINT "store_raffles_prize_id_fkey" FOREIGN KEY ("prize_id") REFERENCES "store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stores" ADD CONSTRAINT "stores_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions_referrals" ADD CONSTRAINT "subscriptions_referrals_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions_referrals" ADD CONSTRAINT "subscriptions_referrals_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "subscriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_subscriber_id_fkey" FOREIGN KEY ("subscriber_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_subscribed_to_id_fkey" FOREIGN KEY ("subscribed_to_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_ticket_categories" ADD CONSTRAINT "support_ticket_categories_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_tickets_messages" ADD CONSTRAINT "support_tickets_messages_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "support_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_tickets_messages" ADD CONSTRAINT "support_tickets_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_tickets_messages" ADD CONSTRAINT "support_tickets_messages_replied_message_id_fkey" FOREIGN KEY ("replied_message_id") REFERENCES "support_tickets_messages"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_assigned_staff_id_fkey" FOREIGN KEY ("assigned_staff_id") REFERENCES "staffs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_assigned_admin_id_fkey" FOREIGN KEY ("assigned_admin_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "support_tickets" ADD CONSTRAINT "support_tickets_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "support_ticket_categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_casino_wager_id_fkey" FOREIGN KEY ("casino_wager_id") REFERENCES "users_casino_wagers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_inventory_item_id_fkey" FOREIGN KEY ("inventory_item_id") REFERENCES "inventories_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_raffle_id_fkey" FOREIGN KEY ("raffle_id") REFERENCES "store_raffles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_leaderboard_record_id_fkey" FOREIGN KEY ("leaderboard_record_id") REFERENCES "leaderboards_records"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_challenge_progress_id_fkey" FOREIGN KEY ("user_challenge_progress_id") REFERENCES "user_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_original_transaction_id_fkey" FOREIGN KEY ("original_transaction_id") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_casino_connections" ADD CONSTRAINT "users_casino_connections_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_casino_connections" ADD CONSTRAINT "users_casino_connections_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_casino_wagers" ADD CONSTRAINT "users_casino_wagers_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_casino_wagers" ADD CONSTRAINT "users_casino_wagers_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "casino_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_casino_wagers" ADD CONSTRAINT "users_casino_wagers_subscription_referral_id_fkey" FOREIGN KEY ("subscription_referral_id") REFERENCES "subscriptions_referrals"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_challenges" ADD CONSTRAINT "user_challenges_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_challenges" ADD CONSTRAINT "user_challenges_store_challenge_id_fkey" FOREIGN KEY ("store_challenge_id") REFERENCES "store_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_challenges" ADD CONSTRAINT "user_challenges_support_ticket_id_fkey" FOREIGN KEY ("support_ticket_id") REFERENCES "support_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_challenges" ADD CONSTRAINT "user_challenges_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "wallets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_notes" ADD CONSTRAINT "users_notes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_notes" ADD CONSTRAINT "users_notes_staff_id_fkey" FOREIGN KEY ("staff_id") REFERENCES "staffs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_notes" ADD CONSTRAINT "users_notes_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "subscriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_oauth_tokens" ADD CONSTRAINT "users_oauth_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "waitlist" ADD CONSTRAINT "waitlist_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_creator_settings" ADD CONSTRAINT "wallet_creator_settings_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_reset_log" ADD CONSTRAINT "wallet_reset_log_wallet_creator_settings_id_fkey" FOREIGN KEY ("wallet_creator_settings_id") REFERENCES "wallet_creator_settings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;
