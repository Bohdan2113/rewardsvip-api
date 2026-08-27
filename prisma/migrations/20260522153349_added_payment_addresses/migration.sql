-- AlterTable
ALTER TABLE "leaderboards_records" ADD COLUMN     "prize_address" TEXT,
ADD COLUMN     "prize_transaction" TEXT;

-- RenameIndex
ALTER INDEX "achievements:created_at:asc_btree" RENAME TO "achievements:created_at:btree";

-- RenameIndex
ALTER INDEX "achievements:store_id:asc_btree" RENAME TO "achievements:creator_id:btree";

-- RenameIndex
ALTER INDEX "achievements:updated_at:asc_btree" RENAME TO "achievements:updated_at:btree";

-- RenameIndex
ALTER INDEX "app_tokens:created_at:asc_btree" RENAME TO "app_tokens:created_at:btree";

-- RenameIndex
ALTER INDEX "app_tokens:provider:asc_btree" RENAME TO "app_tokens:provider:btree";

-- RenameIndex
ALTER INDEX "app_tokens:rate_limit:asc_btree" RENAME TO "app_tokens:rate_limit:btree";

-- RenameIndex
ALTER INDEX "app_tokens:rate_spent:asc_btree" RENAME TO "app_tokens:rate_spent:btree";

-- RenameIndex
ALTER INDEX "app_tokens:token_expires_at:asc_btree" RENAME TO "app_tokens:token_expires_at:btree";

-- RenameIndex
ALTER INDEX "app_tokens:updated_at:asc_btree" RENAME TO "app_tokens:updated_at:btree";

-- RenameIndex
ALTER INDEX "casino_providers:created_at:asc_btree" RENAME TO "casino_providers:created_at:btree";

-- RenameIndex
ALTER INDEX "casino_providers:creator_id:asc_btree" RENAME TO "casino_providers:creator_id:btree";

-- RenameIndex
ALTER INDEX "casino_providers:default:asc_btree" RENAME TO "casino_providers:default:btree";

-- RenameIndex
ALTER INDEX "casino_providers:type:asc_btree" RENAME TO "casino_providers:type:btree";

-- RenameIndex
ALTER INDEX "casino_providers:updated_at:asc_btree" RENAME TO "casino_providers:updated_at:btree";

-- RenameIndex
ALTER INDEX "challenge_chain_challenges:chainId:asc_btree" RENAME TO "challenge_chain_challenges:chainId:btree";

-- RenameIndex
ALTER INDEX "challenge_chain_challenges:challengeId:asc_btree" RENAME TO "challenge_chain_challenges:challengeId:btree";

-- RenameIndex
ALTER INDEX "challenge_chain_challenges:created_at:asc_btree" RENAME TO "challenge_chain_challenges:created_at:btree";

-- RenameIndex
ALTER INDEX "challenge_chain_challenges:order:asc_btree" RENAME TO "challenge_chain_challenges:order:btree";

-- RenameIndex
ALTER INDEX "challenge_chain_challenges:updated_at:asc_btree" RENAME TO "challenge_chain_challenges:updated_at:btree";

-- RenameIndex
ALTER INDEX "challenge_chains:created_at:asc_btree" RENAME TO "challenge_chains:created_at:btree";

-- RenameIndex
ALTER INDEX "challenge_chains:storeId:asc_btree" RENAME TO "challenge_chains:storeId:btree";

-- RenameIndex
ALTER INDEX "challenge_chains:type:asc_btree" RENAME TO "challenge_chains:type:btree";

-- RenameIndex
ALTER INDEX "challenge_chains:updated_at:asc_btree" RENAME TO "challenge_chains:updated_at:btree";

-- RenameIndex
ALTER INDEX "challenge_meta:chain_id:asc_btree" RENAME TO "challenge_meta:chain_id:btree";

-- RenameIndex
ALTER INDEX "challenge_meta:created_at:asc_btree" RENAME TO "challenge_meta:created_at:btree";

-- RenameIndex
ALTER INDEX "challenge_meta:last_complete:asc_btree" RENAME TO "challenge_meta:last_complete:btree";

-- RenameIndex
ALTER INDEX "challenge_meta:store_challenge_id:asc_btree" RENAME TO "challenge_meta:store_challenge_id:btree";

-- RenameIndex
ALTER INDEX "challenge_meta:updated_at:asc_btree" RENAME TO "challenge_meta:updated_at:btree";

-- RenameIndex
ALTER INDEX "challenge_meta:user_id:asc_btree" RENAME TO "challenge_meta:user_id:btree";

-- RenameIndex
ALTER INDEX "challenge_providers:casino_provider_id:asc_btree" RENAME TO "challenge_providers:casino_provider_id:btree";

-- RenameIndex
ALTER INDEX "challenge_chain:chainId:asc_btree" RENAME TO "challenge_chain:chainId:btree";

-- RenameIndex
ALTER INDEX "challenge_chain:challengeId:asc_btree" RENAME TO "challenge_chain:challengeId:btree";

-- RenameIndex
ALTER INDEX "challenge_chain:created_at:asc_btree" RENAME TO "challenge_chain:created_at:btree";

-- RenameIndex
ALTER INDEX "challenge_chain:restart_type:asc_btree" RENAME TO "challenge_chain:restart_type:btree";

-- RenameIndex
ALTER INDEX "challenge_chain:updated_at:asc_btree" RENAME TO "challenge_chain:updated_at:btree";

-- RenameIndex
ALTER INDEX "challenge_templates:check_type:asc_btree" RENAME TO "challenge_templates:check_type:btree";

-- RenameIndex
ALTER INDEX "challenge_templates:created_at:asc_btree" RENAME TO "challenge_templates:created_at:btree";

-- RenameIndex
ALTER INDEX "challenge_templates:provider_id:asc_btree" RENAME TO "challenge_templates:provider_id:btree";

-- RenameIndex
ALTER INDEX "challenge_templates:service_type:asc_btree" RENAME TO "challenge_templates:service_type:btree";

-- RenameIndex
ALTER INDEX "challenge_templates:type:asc_btree" RENAME TO "challenge_templates:type:btree";

-- RenameIndex
ALTER INDEX "challenge_templates:updated_at:asc_btree" RENAME TO "challenge_templates:updated_at:btree";

-- RenameIndex
ALTER INDEX "coming_soon:created_at:asc_btree" RENAME TO "coming_soon:created_at:btree";

-- RenameIndex
ALTER INDEX "coming_soon:updated_at:asc_btree" RENAME TO "coming_soon:updated_at:btree";

-- RenameIndex
ALTER INDEX "creators_settings:maintance_mode:asc_btree" RENAME TO "creators_settings:maintance_mode:btree";

-- RenameIndex
ALTER INDEX "users_settings:created_at:asc_btree" RENAME TO "creators_settings:created_at:btree";

-- RenameIndex
ALTER INDEX "users_settings:updated_at:asc_btree" RENAME TO "creators_settings:updated_at:btree";

-- RenameIndex
ALTER INDEX "creators_settings_metadata:created_at:asc_btree" RENAME TO "creators_settings_metadata:created_at:btree";

-- RenameIndex
ALTER INDEX "creators_settings_metadata:updated_at:asc_btree" RENAME TO "creators_settings_metadata:updated_at:btree";

-- RenameIndex
ALTER INDEX "events:created_at:asc_btree" RENAME TO "events:created_at:btree";

-- RenameIndex
ALTER INDEX "events:ending_at:asc_btree" RENAME TO "events:ending_at:btree";

-- RenameIndex
ALTER INDEX "events:platform:asc_btree" RENAME TO "events:platform:btree";

-- RenameIndex
ALTER INDEX "events:starting_at:asc_btree" RENAME TO "events:starting_at:btree";

-- RenameIndex
ALTER INDEX "events:type:asc_btree" RENAME TO "events:type:btree";

-- RenameIndex
ALTER INDEX "events:updated_at:asc_btree" RENAME TO "events:updated_at:btree";

-- RenameIndex
ALTER INDEX "events:user_id:asc_btree" RENAME TO "events:user_id:btree";

-- RenameIndex
ALTER INDEX "experience_levels:created_at:asc_btree" RENAME TO "experience_levels:created_at:btree";

-- RenameIndex
ALTER INDEX "experience_levels:points:asc_btree" RENAME TO "experience_levels:points:btree";

-- RenameIndex
ALTER INDEX "experience_levels:updated_at:asc_btree" RENAME TO "experience_levels:updated_at:btree";

-- RenameIndex
ALTER INDEX "faqs:created_at:asc_btree" RENAME TO "faqs:created_at:btree";

-- RenameIndex
ALTER INDEX "faqs:creator_id:asc_btree" RENAME TO "faqs:creator_id:btree";

-- RenameIndex
ALTER INDEX "faqs:order:asc_btree" RENAME TO "faqs:order:btree";

-- RenameIndex
ALTER INDEX "faqs:type:asc_btree" RENAME TO "faqs:type:btree";

-- RenameIndex
ALTER INDEX "faqs:updated_at:asc_btree" RENAME TO "faqs:updated_at:btree";

-- RenameIndex
ALTER INDEX "inventories_items:created_at:asc_btree" RENAME TO "inventories_items:created_at:btree";

-- RenameIndex
ALTER INDEX "inventories_items:is_deleted:asc_btree" RENAME TO "inventories_items:is_deleted:btree";

-- RenameIndex
ALTER INDEX "inventories_items:price:asc_btree" RENAME TO "inventories_items:price:btree";

-- RenameIndex
ALTER INDEX "inventories_items:source:asc_btree" RENAME TO "inventories_items:source:btree";

-- RenameIndex
ALTER INDEX "inventories_items:store_raffle_id:asc_btree" RENAME TO "inventories_items:store_raffle_id:btree";

-- RenameIndex
ALTER INDEX "inventories_items:updated_at:asc_btree" RENAME TO "inventories_items:updated_at:btree";

-- RenameIndex
ALTER INDEX "leaderboards:created_at:asc_btree" RENAME TO "leaderboards:created_at:btree";

-- RenameIndex
ALTER INDEX "leaderboards:creator_id:asc_btree" RENAME TO "leaderboards:creator_id:btree";

-- RenameIndex
ALTER INDEX "leaderboards:ended_at:asc_btree" RENAME TO "leaderboards:ended_at:btree";

-- RenameIndex
ALTER INDEX "leaderboards:positions_summary_cash:asc_btree" RENAME TO "leaderboards:positions_summary_cash:btree";

-- RenameIndex
ALTER INDEX "leaderboards:positions_summary_points:asc_btree" RENAME TO "leaderboards:positions_summary_points:btree";

-- RenameIndex
ALTER INDEX "leaderboards:positions_total_count:asc_btree" RENAME TO "leaderboards:positions_total_count:btree";

-- RenameIndex
ALTER INDEX "leaderboards:provider_id:asc_btree" RENAME TO "leaderboards:provider_id:btree";

-- RenameIndex
ALTER INDEX "leaderboards:started_at:asc_btree" RENAME TO "leaderboards:started_at:btree";

-- RenameIndex
ALTER INDEX "leaderboards:updated_at:asc_btree" RENAME TO "leaderboards:updated_at:btree";

-- RenameIndex
ALTER INDEX "leaderboards_excludes:created_at:asc_btree" RENAME TO "leaderboards_excludes:created_at:btree";

-- RenameIndex
ALTER INDEX "leaderboards_excludes:creator_id:asc_btree" RENAME TO "leaderboards_excludes:creator_id:btree";

-- RenameIndex
ALTER INDEX "leaderboards_excludes:leaderboard_id:asc_btree" RENAME TO "leaderboards_excludes:leaderboard_id:btree";

-- RenameIndex
ALTER INDEX "leaderboards_excludes:provider_id:asc_btree" RENAME TO "leaderboards_excludes:provider_id:btree";

-- RenameIndex
ALTER INDEX "leaderboards_excludes:type:asc_btree" RENAME TO "leaderboards_excludes:type:btree";

-- RenameIndex
ALTER INDEX "leaderboards_excludes:updated_at:asc_btree" RENAME TO "leaderboards_excludes:updated_at:btree";

-- RenameIndex
ALTER INDEX "leaderboards_records:casino_id:asc_btree" RENAME TO "leaderboards_records:casino_id:btree";

-- RenameIndex
ALTER INDEX "leaderboards_records:created_at:asc_btree" RENAME TO "leaderboards_records:created_at:btree";

-- RenameIndex
ALTER INDEX "leaderboards_records:leaderboard_id:asc_btree" RENAME TO "leaderboards_records:leaderboard_id:btree";

-- RenameIndex
ALTER INDEX "leaderboards_records:order:asc_btree" RENAME TO "leaderboards_records:order:btree";

-- RenameIndex
ALTER INDEX "leaderboards_records:prize_paid:asc_btree" RENAME TO "leaderboards_records:prize_paid:btree";

-- RenameIndex
ALTER INDEX "leaderboards_records:provider_id:asc_btree" RENAME TO "leaderboards_records:provider_id:btree";

-- RenameIndex
ALTER INDEX "leaderboards_records:referral_id:asc_btree" RENAME TO "leaderboards_records:referral_id:btree";

-- RenameIndex
ALTER INDEX "leaderboards_records:updated_at:asc_btree" RENAME TO "leaderboards_records:updated_at:btree";

-- RenameIndex
ALTER INDEX "leaderboards_records:wagered:asc_btree" RENAME TO "leaderboards_records:wagered:btree";

-- RenameIndex
ALTER INDEX "live_streams:created_at:asc_btree" RENAME TO "live_streams:created_at:btree";

-- RenameIndex
ALTER INDEX "live_streams:creator_id:asc_btree" RENAME TO "live_streams:creator_id:btree";

-- RenameIndex
ALTER INDEX "live_streams:is_casino:asc_btree" RENAME TO "live_streams:is_casino:btree";

-- RenameIndex
ALTER INDEX "live_streams:is_live:asc_btree" RENAME TO "live_streams:is_live:btree";

-- RenameIndex
ALTER INDEX "live_streams:is_mature:asc_btree" RENAME TO "live_streams:is_mature:btree";

-- RenameIndex
ALTER INDEX "live_streams:provider:asc_btree" RENAME TO "live_streams:provider:btree";

-- RenameIndex
ALTER INDEX "live_streams:updated_at:asc_btree" RENAME TO "live_streams:updated_at:btree";

-- RenameIndex
ALTER INDEX "live_streams:viewers_count:asc_btree" RENAME TO "live_streams:viewers_count:btree";

-- RenameIndex
ALTER INDEX "live_streams_bans:banned_until:asc_btree" RENAME TO "live_streams_bans:banned_until:btree";

-- RenameIndex
ALTER INDEX "live_streams_bans:created_at:asc_btree" RENAME TO "live_streams_bans:created_at:btree";

-- RenameIndex
ALTER INDEX "live_streams_bans:live_stream_id:asc_btree" RENAME TO "live_streams_bans:live_stream_id:btree";

-- RenameIndex
ALTER INDEX "live_streams_bans:updated_at:asc_btree" RENAME TO "live_streams_bans:updated_at:btree";

-- RenameIndex
ALTER INDEX "live_streams_bans:user_id:asc_btree" RENAME TO "live_streams_bans:user_id:btree";

-- RenameIndex
ALTER INDEX "live_streams_leaderboards:created_at:asc_btree" RENAME TO "live_streams_leaderboards:created_at:btree";

-- RenameIndex
ALTER INDEX "live_streams_leaderboards:ended_at:asc_btree" RENAME TO "live_streams_leaderboards:ended_at:btree";

-- RenameIndex
ALTER INDEX "live_streams_leaderboards:period:asc_btree" RENAME TO "live_streams_leaderboards:period:btree";

-- RenameIndex
ALTER INDEX "live_streams_leaderboards:started_at:asc_btree" RENAME TO "live_streams_leaderboards:started_at:btree";

-- RenameIndex
ALTER INDEX "live_streams_leaderboards:updated_at:asc_btree" RENAME TO "live_streams_leaderboards:updated_at:btree";

-- RenameIndex
ALTER INDEX "live_streams_leaderboards_records:created_at:asc_btree" RENAME TO "live_streams_leaderboards_records:created_at:btree";

-- RenameIndex
ALTER INDEX "live_streams_leaderboards_records:leaderboard_id:asc_btree" RENAME TO "live_streams_leaderboards_records:leaderboard_id:btree";

-- RenameIndex
ALTER INDEX "live_streams_leaderboards_records:order:asc_btree" RENAME TO "live_streams_leaderboards_records:order:btree";

-- RenameIndex
ALTER INDEX "live_streams_leaderboards_records:prize_paid:asc_btree" RENAME TO "live_streams_leaderboards_records:prize_paid:btree";

-- RenameIndex
ALTER INDEX "live_streams_leaderboards_records:updated_at:asc_btree" RENAME TO "live_streams_leaderboards_records:updated_at:btree";

-- RenameIndex
ALTER INDEX "live_streams_messages:created_at:asc_btree" RENAME TO "live_streams_messages:created_at:btree";

-- RenameIndex
ALTER INDEX "live_streams_messages:is_pinned:asc_btree" RENAME TO "live_streams_messages:is_pinned:btree";

-- RenameIndex
ALTER INDEX "live_streams_messages:live_stream_id:asc_btree" RENAME TO "live_streams_messages:live_stream_id:btree";

-- RenameIndex
ALTER INDEX "live_streams_messages:provider:asc_btree" RENAME TO "live_streams_messages:provider:btree";

-- RenameIndex
ALTER INDEX "live_streams_messages:sender_id:asc_btree" RENAME TO "live_streams_messages:sender_id:btree";

-- RenameIndex
ALTER INDEX "live_streams_messages:updated_at:asc_btree" RENAME TO "live_streams_messages:updated_at:btree";

-- RenameIndex
ALTER INDEX "live_streams_watches:created_at:asc_btree" RENAME TO "live_streams_watches:created_at:btree";

-- RenameIndex
ALTER INDEX "live_streams_watches:live_stream_id:asc_btree" RENAME TO "live_streams_watches:live_stream_id:btree";

-- RenameIndex
ALTER INDEX "live_streams_watches:updated_at:asc_btree" RENAME TO "live_streams_watches:updated_at:btree";

-- RenameIndex
ALTER INDEX "live_streams_watches:user_id:asc_btree" RENAME TO "live_streams_watches:user_id:btree";

-- RenameIndex
ALTER INDEX "lootbox_open_histories:created_at:asc_btree" RENAME TO "lootbox_open_histories:created_at:btree";

-- RenameIndex
ALTER INDEX "lootbox_open_histories:lootbox_id:asc_btree" RENAME TO "lootbox_open_histories:lootbox_id:btree";

-- RenameIndex
ALTER INDEX "lootbox_open_histories:lootbox_version:asc_btree" RENAME TO "lootbox_open_histories:lootbox_version:btree";

-- RenameIndex
ALTER INDEX "lootbox_open_histories:product_price:asc_btree" RENAME TO "lootbox_open_histories:product_price:btree";

-- RenameIndex
ALTER INDEX "lootbox_open_histories:store_product_id:asc_btree" RENAME TO "lootbox_open_histories:store_product_id:btree";

-- RenameIndex
ALTER INDEX "lootbox_open_histories:updated_at:asc_btree" RENAME TO "lootbox_open_histories:updated_at:btree";

-- RenameIndex
ALTER INDEX "lootbox_open_histories:user_id:asc_btree" RENAME TO "lootbox_open_histories:user_id:btree";

-- RenameIndex
ALTER INDEX "lootboxes:created_at:asc_btree" RENAME TO "lootboxes:created_at:btree";

-- RenameIndex
ALTER INDEX "lootboxes:is_deleted:asc_btree" RENAME TO "lootboxes:is_deleted:btree";

-- RenameIndex
ALTER INDEX "lootboxes:mark:asc_btree" RENAME TO "lootboxes:mark:btree";

-- RenameIndex
ALTER INDEX "lootboxes:updated_at:asc_btree" RENAME TO "lootboxes:updated_at:btree";

-- RenameIndex
ALTER INDEX "lootboxes:user_id:asc_btree" RENAME TO "lootboxes:user_id:btree";

-- RenameIndex
ALTER INDEX "notifications:challenge_id:asc_btree" RENAME TO "notifications:challenge_id:btree";

-- RenameIndex
ALTER INDEX "notifications:createdAt:asc_btree" RENAME TO "notifications:created_at:btree";

-- RenameIndex
ALTER INDEX "notifications:event_id:asc_btree" RENAME TO "notifications:event_id:btree";

-- RenameIndex
ALTER INDEX "notifications:leaderboard_id:asc_btree" RENAME TO "notifications:leaderboard_id:btree";

-- RenameIndex
ALTER INDEX "notifications:lootbox_id:asc_btree" RENAME TO "notifications:lootbox_id:btree";

-- RenameIndex
ALTER INDEX "notifications:offer_exclusive_id:asc_btree" RENAME TO "notifications:offer_exclusive_id:btree";

-- RenameIndex
ALTER INDEX "notifications:provider:asc_btree" RENAME TO "notifications:provider:btree";

-- RenameIndex
ALTER INDEX "notifications:raffle_id:asc_btree" RENAME TO "notifications:raffle_id:btree";

-- RenameIndex
ALTER INDEX "notifications:status:asc_btree" RENAME TO "notifications:status:btree";

-- RenameIndex
ALTER INDEX "notifications:store_id:asc_btree" RENAME TO "notifications:store_id:btree";

-- RenameIndex
ALTER INDEX "notifications:store_product_id:asc_btree" RENAME TO "notifications:store_product_id:btree";

-- RenameIndex
ALTER INDEX "notifications:subscription_id:asc_btree" RENAME TO "notifications:subscription_id:btree";

-- RenameIndex
ALTER INDEX "notifications:transaction_id:asc_btree" RENAME TO "notifications:transaction_id:btree";

-- RenameIndex
ALTER INDEX "notifications:type:asc_btree" RENAME TO "notifications:type:btree";

-- RenameIndex
ALTER INDEX "notifications:updatedAt:asc_btree" RENAME TO "notifications:updated_at:btree";

-- RenameIndex
ALTER INDEX "offer_platforms:created_at:asc_btree" RENAME TO "offer_platforms:created_at:btree";

-- RenameIndex
ALTER INDEX "offer_platforms:creator_id:asc_btree" RENAME TO "offer_platforms:creator_id:btree";

-- RenameIndex
ALTER INDEX "offer_platforms:updated_at:asc_btree" RENAME TO "offer_platforms:updated_at:btree";

-- RenameIndex
ALTER INDEX "offers_exclusive:created_at:asc_btree" RENAME TO "offers_exclusive:created_at:btree";

-- RenameIndex
ALTER INDEX "offers_exclusive:creator_id:asc_btree" RENAME TO "offers_exclusive:creator_id:btree";

-- RenameIndex
ALTER INDEX "offers_exclusive:status:asc_btree" RENAME TO "offers_exclusive:status:btree";

-- RenameIndex
ALTER INDEX "offers_exclusive:updated_at:asc_btree" RENAME TO "offers_exclusive:updated_at:btree";

-- RenameIndex
ALTER INDEX "product-order:created_at:asc_btree" RENAME TO "product-order:created_at:btree";

-- RenameIndex
ALTER INDEX "product-order:income:asc_btree" RENAME TO "product-order:income:btree";

-- RenameIndex
ALTER INDEX "product-order:inventory_item_id:asc_btree" RENAME TO "product-order:inventory_item_id:btree";

-- RenameIndex
ALTER INDEX "product-order:product_id:asc_btree" RENAME TO "product-order:product_id:btree";

-- RenameIndex
ALTER INDEX "product-order:support_ticket_id:asc_btree" RENAME TO "product-order:support_ticket_id:btree";

-- RenameIndex
ALTER INDEX "product-order:updated_at:asc_btree" RENAME TO "product-order:updated_at:btree";

-- RenameIndex
ALTER INDEX "product-order:user_id:asc_btree" RENAME TO "product-order:user_id:btree";

-- RenameIndex
ALTER INDEX "raffle_ticket:created_at:asc_btree" RENAME TO "raffle_ticket:created_at:btree";

-- RenameIndex
ALTER INDEX "raffle_ticket:raffle_id:asc_btree" RENAME TO "raffle_ticket:raffle_id:btree";

-- RenameIndex
ALTER INDEX "raffle_ticket:user_id:asc_btree" RENAME TO "raffle_ticket:user_id:btree";

-- RenameIndex
ALTER INDEX "staffs:created_at:asc_btree" RENAME TO "staffs:created_at:btree";

-- RenameIndex
ALTER INDEX "staffs:creator_id:asc_btree" RENAME TO "staffs:creator_id:btree";

-- RenameIndex
ALTER INDEX "staffs:last_login_at:asc_btree" RENAME TO "staffs:last_login_at:btree";

-- RenameIndex
ALTER INDEX "staffs:member_id:asc_btree" RENAME TO "staffs:member_id:btree";

-- RenameIndex
ALTER INDEX "staffs:updated_at:asc_btree" RENAME TO "staffs:updated_at:btree";

-- RenameIndex
ALTER INDEX "store_challenges:achievements_id:asc_btree" RENAME TO "store_challenges:achievements_id:btree";

-- RenameIndex
ALTER INDEX "store_challenges:created_at:asc_btree" RENAME TO "store_challenges:created_at:btree";

-- RenameIndex
ALTER INDEX "store_challenges:status:asc_btree" RENAME TO "store_challenges:status:btree";

-- RenameIndex
ALTER INDEX "store_challenges:store_id:asc_btree" RENAME TO "store_challenges:store_id:btree";

-- RenameIndex
ALTER INDEX "store_challenges:task_template_id:asc_btree" RENAME TO "store_challenges:task_template_id:btree";

-- RenameIndex
ALTER INDEX "store_challenges:type:asc_btree" RENAME TO "store_challenges:type:btree";

-- RenameIndex
ALTER INDEX "store_challenges:updated_at:asc_btree" RENAME TO "store_challenges:updated_at:btree";

-- RenameIndex
ALTER INDEX "store_products:created_at:asc_btree" RENAME TO "store_products:created_at:btree";

-- RenameIndex
ALTER INDEX "store_products:rarity:asc_btree" RENAME TO "store_products:rarity:btree";

-- RenameIndex
ALTER INDEX "store_products:status:asc_btree" RENAME TO "store_products:status:btree";

-- RenameIndex
ALTER INDEX "store_products:store_id:asc_btree" RENAME TO "store_products:store_id:btree";

-- RenameIndex
ALTER INDEX "store_products:type:asc_btree" RENAME TO "store_products:type:btree";

-- RenameIndex
ALTER INDEX "store_products:updated_at:asc_btree" RENAME TO "store_products:updated_at:btree";

-- RenameIndex
ALTER INDEX "raffle:created_at:asc_btree" RENAME TO "raffle:created_at:btree";

-- RenameIndex
ALTER INDEX "raffle:end_at:asc_btree" RENAME TO "raffle:end_at:btree";

-- RenameIndex
ALTER INDEX "raffle:owner_id:asc_btree" RENAME TO "raffle:owner_id:btree";

-- RenameIndex
ALTER INDEX "raffle:prize_id:asc_btree" RENAME TO "raffle:prize_id:btree";

-- RenameIndex
ALTER INDEX "raffle:start_at:asc_btree" RENAME TO "raffle:start_at:btree";

-- RenameIndex
ALTER INDEX "raffle:status:asc_btree" RENAME TO "raffle:status:btree";

-- RenameIndex
ALTER INDEX "raffle:store_id:asc_btree" RENAME TO "raffle:store_id:btree";

-- RenameIndex
ALTER INDEX "raffle:type:asc_btree" RENAME TO "raffle:type:btree";

-- RenameIndex
ALTER INDEX "subscriptions:created_at:asc_btree" RENAME TO "subscriptions:created_at:btree";

-- RenameIndex
ALTER INDEX "subscriptions:order:asc_btree" RENAME TO "subscriptions:order:btree";

-- RenameIndex
ALTER INDEX "subscriptions:subscriber_id:asc_btree" RENAME TO "subscriptions:subscriber_id:btree";

-- RenameIndex
ALTER INDEX "subscriptions:subscriber_to_id:asc_btree" RENAME TO "subscriptions:subscriber_to_id:btree";

-- RenameIndex
ALTER INDEX "subscriptions:updated_at:asc_btree" RENAME TO "subscriptions:updated_at:btree";

-- RenameIndex
ALTER INDEX "subscriptions_referrals:created_at:asc_btree" RENAME TO "subscriptions_referrals:created_at:btree";

-- RenameIndex
ALTER INDEX "subscriptions_referrals:provider_id:asc_btree" RENAME TO "subscriptions_referrals:provider_id:btree";

-- RenameIndex
ALTER INDEX "subscriptions_referrals:status:asc_btree" RENAME TO "subscriptions_referrals:status:btree";

-- RenameIndex
ALTER INDEX "subscriptions_referrals:subscription_id:asc_btree" RENAME TO "subscriptions_referrals:subscription_id:btree";

-- RenameIndex
ALTER INDEX "subscriptions_referrals:updated_at:asc_btree" RENAME TO "subscriptions_referrals:updated_at:btree";

-- RenameIndex
ALTER INDEX "support_ticket_categories:created_at:asc_btree" RENAME TO "support_ticket_categories:created_at:btree";

-- RenameIndex
ALTER INDEX "support_ticket_categories:creator_id:asc_btree" RENAME TO "support_ticket_categories:creator_id:btree";

-- RenameIndex
ALTER INDEX "support_ticket_categories:updated_at:asc_btree" RENAME TO "support_ticket_categories:updated_at:btree";

-- RenameIndex
ALTER INDEX "support_tickets:assigned_staff_id:asc_btree" RENAME TO "support_tickets:assigned_staff_id:btree";

-- RenameIndex
ALTER INDEX "support_tickets:created_at:asc_btree" RENAME TO "support_tickets:created_at:btree";

-- RenameIndex
ALTER INDEX "support_tickets:creator_id:asc_btree" RENAME TO "support_tickets:creator_id:btree";

-- RenameIndex
ALTER INDEX "support_tickets:priority:asc_btree" RENAME TO "support_tickets:priority:btree";

-- RenameIndex
ALTER INDEX "support_tickets:status:asc_btree" RENAME TO "support_tickets:status:btree";

-- RenameIndex
ALTER INDEX "support_tickets:type:asc_btree" RENAME TO "support_tickets:type:btree";

-- RenameIndex
ALTER INDEX "support_tickets:updated_at:asc_btree" RENAME TO "support_tickets:updated_at:btree";

-- RenameIndex
ALTER INDEX "support_tickets:user_id:asc_btree" RENAME TO "support_tickets:user_id:btree";

-- RenameIndex
ALTER INDEX "support_tickets_messages:created_at:asc_btree" RENAME TO "support_tickets_messages:created_at:btree";

-- RenameIndex
ALTER INDEX "support_tickets_messages:is_read:asc_btree" RENAME TO "support_tickets_messages:is_read:btree";

-- RenameIndex
ALTER INDEX "support_tickets_messages:replied_message_id:asc_btree" RENAME TO "support_tickets_messages:replied_message_id:btree";

-- RenameIndex
ALTER INDEX "support_tickets_messages:sender_id:asc_btree" RENAME TO "support_tickets_messages:sender_id:btree";

-- RenameIndex
ALTER INDEX "support_tickets_messages:ticket_id:asc_btree" RENAME TO "support_tickets_messages:ticket_id:btree";

-- RenameIndex
ALTER INDEX "support_tickets_messages:updated_at:asc_btree" RENAME TO "support_tickets_messages:updated_at:btree";

-- RenameIndex
ALTER INDEX "transactions:created_at:asc_btree" RENAME TO "transactions:created_at:btree";

-- RenameIndex
ALTER INDEX "transactions:inventory_item_id:asc_btree" RENAME TO "transactions:inventory_item_id:btree";

-- RenameIndex
ALTER INDEX "transactions:order_id:asc_btree" RENAME TO "transactions:order_id:btree";

-- RenameIndex
ALTER INDEX "transactions:tag:asc_btree" RENAME TO "transactions:tag:btree";

-- RenameIndex
ALTER INDEX "transactions:type:asc_btree" RENAME TO "transactions:type:btree";

-- RenameIndex
ALTER INDEX "transactions:user_challenge_progress_id:asc_btree" RENAME TO "transactions:user_challenge_progress_id:btree";

-- RenameIndex
ALTER INDEX "transactions:walletId:asc_btree" RENAME TO "transactions:wallet_id:btree";

-- RenameIndex
ALTER INDEX "user-achievements:created_at:asc_btree" RENAME TO "user-achievements:created_at:btree";

-- RenameIndex
ALTER INDEX "user-achievements:subscriber_id:asc_btree" RENAME TO "user-achievements:achievement_id:btree";

-- RenameIndex
ALTER INDEX "user-achievements:subscriber_to_id:asc_btree" RENAME TO "user-achievements:user_id:btree";

-- RenameIndex
ALTER INDEX "user-achievements:updated_at:asc_btree" RENAME TO "user-achievements:updated_at:btree";

-- RenameIndex
ALTER INDEX "user_challenges:completed_at:asc_btree" RENAME TO "user_challenges:completed_at:btree";

-- RenameIndex
ALTER INDEX "user_challenges:created_at:asc_btree" RENAME TO "user_challenges:created_at:btree";

-- RenameIndex
ALTER INDEX "user_challenges:progress_amount:asc_btree" RENAME TO "user_challenges:progress_amount:btree";

-- RenameIndex
ALTER INDEX "user_challenges:progress_duration:asc_btree" RENAME TO "user_challenges:progress_duration:btree";

-- RenameIndex
ALTER INDEX "user_challenges:status:asc_btree" RENAME TO "user_challenges:status:btree";

-- RenameIndex
ALTER INDEX "user_challenges:status_payment:asc_btree" RENAME TO "user_challenges:status_payment:btree";

-- RenameIndex
ALTER INDEX "user_challenges:store_challenge_id:asc_btree" RENAME TO "user_challenges:store_challenge_id:btree";

-- RenameIndex
ALTER INDEX "user_challenges:updated_at:asc_btree" RENAME TO "user_challenges:updated_at:btree";

-- RenameIndex
ALTER INDEX "user_challenges:wallet_id:asc_btree" RENAME TO "user_challenges:wallet_id:btree";

-- RenameIndex
ALTER INDEX "users:created_at:asc_btree" RENAME TO "users:created_at:btree";

-- RenameIndex
ALTER INDEX "users:is_approved:asc_btree" RENAME TO "users:is_approved:btree";

-- RenameIndex
ALTER INDEX "users:is_deleted:asc_btree" RENAME TO "users:is_deleted:btree";

-- RenameIndex
ALTER INDEX "users:is_faux:asc_btree" RENAME TO "users:is_faux:btree";

-- RenameIndex
ALTER INDEX "users:is_live:asc_btree" RENAME TO "users:is_live:btree";

-- RenameIndex
ALTER INDEX "users:is_online:asc_btree" RENAME TO "users:is_online:btree";

-- RenameIndex
ALTER INDEX "users:updated_at:asc_btree" RENAME TO "users:updated_at:btree";

-- RenameIndex
ALTER INDEX "users_casino_connections:created_at:asc_btree" RENAME TO "users_casino_connections:created_at:btree";

-- RenameIndex
ALTER INDEX "users_casino_connections:provider_id:asc_btree" RENAME TO "users_casino_connections:provider_id:btree";

-- RenameIndex
ALTER INDEX "users_casino_connections:updated_at:asc_btree" RENAME TO "users_casino_connections:updated_at:btree";

-- RenameIndex
ALTER INDEX "users_casino_connections:user_id:asc_btree" RENAME TO "users_casino_connections:user_id:btree";

-- RenameIndex
ALTER INDEX "users_casino_wagers:casino_id:asc_btree" RENAME TO "users_casino_wagers:casino_id:btree";

-- RenameIndex
ALTER INDEX "users_casino_wagers:casino_username:asc_btree" RENAME TO "users_casino_wagers:casino_username:btree";

-- RenameIndex
ALTER INDEX "users_casino_wagers:created_at:asc_btree" RENAME TO "users_casino_wagers:created_at:btree";

-- RenameIndex
ALTER INDEX "users_casino_wagers:creator_id:asc_btree" RENAME TO "users_casino_wagers:creator_id:btree";

-- RenameIndex
ALTER INDEX "users_casino_wagers:provider_id:asc_btree" RENAME TO "users_casino_wagers:provider_id:btree";

-- RenameIndex
ALTER INDEX "users_casino_wagers:referral_id:asc_btree" RENAME TO "users_casino_wagers:referral_id:btree";

-- RenameIndex
ALTER INDEX "users_casino_wagers:updated_at:asc_btree" RENAME TO "users_casino_wagers:updated_at:btree";

-- RenameIndex
ALTER INDEX "users_casino_wagers:wagered:asc_btree" RENAME TO "users_casino_wagers:wagered:btree";

-- RenameIndex
ALTER INDEX "users_notes:created_at:asc_btree" RENAME TO "users_notes:created_at:btree";

-- RenameIndex
ALTER INDEX "users_notes:staff_id:asc_btree" RENAME TO "users_notes:staff_id:btree";

-- RenameIndex
ALTER INDEX "users_notes:subscription_id:asc_btree" RENAME TO "users_notes:subscription_id:btree";

-- RenameIndex
ALTER INDEX "users_notes:updated_at:asc_btree" RENAME TO "users_notes:updated_at:btree";

-- RenameIndex
ALTER INDEX "users_notes:user_id:asc_btree" RENAME TO "users_notes:user_id:btree";

-- RenameIndex
ALTER INDEX "users_oauth_tokens:access_token_expires_at:asc_btree" RENAME TO "users_oauth_tokens:access_token_expires_at:btree";

-- RenameIndex
ALTER INDEX "users_oauth_tokens:account_id:asc_btree" RENAME TO "users_oauth_tokens:account_id:btree";

-- RenameIndex
ALTER INDEX "users_oauth_tokens:account_slug:asc_btree" RENAME TO "users_oauth_tokens:account_slug:btree";

-- RenameIndex
ALTER INDEX "users_oauth_tokens:created_at:asc_btree" RENAME TO "users_oauth_tokens:created_at:btree";

-- RenameIndex
ALTER INDEX "users_oauth_tokens:provider:asc_btree" RENAME TO "users_oauth_tokens:provider:btree";

-- RenameIndex
ALTER INDEX "users_oauth_tokens:refresh_token_expires_at:asc_btree" RENAME TO "users_oauth_tokens:refresh_token_expires_at:btree";

-- RenameIndex
ALTER INDEX "users_oauth_tokens:updated_at:asc_btree" RENAME TO "users_oauth_tokens:updated_at:btree";

-- RenameIndex
ALTER INDEX "users_oauth_tokens:user_id:asc_btree" RENAME TO "users_oauth_tokens:user_id:btree";

-- RenameIndex
ALTER INDEX "users_sessions:created_at:asc_btree" RENAME TO "users_sessions:created_at:btree";

-- RenameIndex
ALTER INDEX "users_sessions:updated_at:asc_btree" RENAME TO "users_sessions:updated_at:btree";

-- RenameIndex
ALTER INDEX "users_sessions:user_id:asc_btree" RENAME TO "users_sessions:user_id:btree";

-- RenameIndex
ALTER INDEX "waitlist:createdAt:asc_btree" RENAME TO "waitlist:created_at:btree";

-- RenameIndex
ALTER INDEX "waitlist:status:asc_btree" RENAME TO "waitlist:status:btree";

-- RenameIndex
ALTER INDEX "waitlist:updatedAt:asc_btree" RENAME TO "waitlist:updated_at:btree";

-- RenameIndex
ALTER INDEX "waitlist:user_id:asc_btree" RENAME TO "waitlist:user_id:btree";

-- RenameIndex
ALTER INDEX "wallet_creator_settings:created_at:asc_btree" RENAME TO "wallet_creator_settings:created_at:btree";

-- RenameIndex
ALTER INDEX "wallet_creator_settings:store_id:asc_btree" RENAME TO "wallet_creator_settings:store_id:btree";

-- RenameIndex
ALTER INDEX "wallet_creator_settings:type:asc_btree" RENAME TO "wallet_creator_settings:type:btree";

-- RenameIndex
ALTER INDEX "wallet_creator_settings:updated_at:asc_btree" RENAME TO "wallet_creator_settings:updated_at:btree";

-- RenameIndex
ALTER INDEX "wallet_reset_log:created_at:asc_btree" RENAME TO "wallet_reset_log:created_at:btree";

-- RenameIndex
ALTER INDEX "wallet_reset_log:store_id:asc_btree" RENAME TO "wallet_reset_log:wallet_creator_settings_id:btree";

-- RenameIndex
ALTER INDEX "wallet_reset_log:updated_at:asc_btree" RENAME TO "wallet_reset_log:updated_at:btree";

-- RenameIndex
ALTER INDEX "wallets:created_at:asc_btree" RENAME TO "wallets:created_at:btree";

-- RenameIndex
ALTER INDEX "wallets:store_id:asc_btree" RENAME TO "wallets:store_id:btree";

-- RenameIndex
ALTER INDEX "wallets:type:asc_btree" RENAME TO "wallets:type:btree";

-- RenameIndex
ALTER INDEX "wallets:updated_at:asc_btree" RENAME TO "wallets:updated_at:btree";

-- RenameIndex
ALTER INDEX "wallets:user_id:asc_btree" RENAME TO "wallets:user_id:btree";
