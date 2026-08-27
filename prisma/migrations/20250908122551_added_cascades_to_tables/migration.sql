-- DropForeignKey
ALTER TABLE "public"."challenge_templates" DROP CONSTRAINT "challenge_templates_provider_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."events" DROP CONSTRAINT "events_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."events_members" DROP CONSTRAINT "events_members_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."leaderboards" DROP CONSTRAINT "leaderboards_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."lootbox_identities" DROP CONSTRAINT "lootbox_identities_lootbox_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."lootbox_items" DROP CONSTRAINT "lootbox_items_lootbox_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."lootbox_items" DROP CONSTRAINT "lootbox_items_lootbox_id_lootbox_version_fkey";

-- DropForeignKey
ALTER TABLE "public"."lootbox_items" DROP CONSTRAINT "lootbox_items_store_product_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."lootbox_open_histories" DROP CONSTRAINT "lootbox_open_histories_lootbox_id_lootbox_version_fkey";

-- DropForeignKey
ALTER TABLE "public"."lootbox_open_histories" DROP CONSTRAINT "lootbox_open_histories_lootbox_id_lootbox_version_store_pr_fkey";

-- DropForeignKey
ALTER TABLE "public"."lootbox_open_histories" DROP CONSTRAINT "lootbox_open_histories_store_product_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."lootbox_open_histories" DROP CONSTRAINT "lootbox_open_histories_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."lootboxes" DROP CONSTRAINT "lootboxes_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."notifications" DROP CONSTRAINT "notifications_challenge_progress_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."notifications" DROP CONSTRAINT "notifications_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."notifications" DROP CONSTRAINT "notifications_order_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."notifications" DROP CONSTRAINT "notifications_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."offer_platforms" DROP CONSTRAINT "offer_platforms_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."offers_exclusive" DROP CONSTRAINT "offers_exclusive_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."product-order" DROP CONSTRAINT "product-order_product_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."product-order" DROP CONSTRAINT "product-order_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."raffle_ticket" DROP CONSTRAINT "raffle_ticket_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."staffs" DROP CONSTRAINT "staffs_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."staffs" DROP CONSTRAINT "staffs_member_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."store_challenges" DROP CONSTRAINT "store_challenges_store_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."store_products" DROP CONSTRAINT "store_products_store_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."store_raffles" DROP CONSTRAINT "store_raffles_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."store_raffles" DROP CONSTRAINT "store_raffles_prize_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."store_raffles" DROP CONSTRAINT "store_raffles_store_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."stores" DROP CONSTRAINT "stores_owner_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."subscriptions" DROP CONSTRAINT "subscriptions_subscriber_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."subscriptions" DROP CONSTRAINT "subscriptions_subscriber_to_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."subscriptions_referrals" DROP CONSTRAINT "subscriptions_referrals_subscription_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."support_tickets" DROP CONSTRAINT "support_tickets_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."support_tickets" DROP CONSTRAINT "support_tickets_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."support_tickets_messages" DROP CONSTRAINT "support_tickets_messages_sender_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."support_tickets_messages" DROP CONSTRAINT "support_tickets_messages_ticket_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."transactions" DROP CONSTRAINT "transactions_user_challenge_progress_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."transactions" DROP CONSTRAINT "transactions_wallet_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."user_challenges" DROP CONSTRAINT "user_challenges_store_challenge_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."user_challenges" DROP CONSTRAINT "user_challenges_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."user_challenges" DROP CONSTRAINT "user_challenges_wallet_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."users_casino_wagers" DROP CONSTRAINT "users_casino_wagers_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."waitlist" DROP CONSTRAINT "waitlist_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."wallet_creator_settings" DROP CONSTRAINT "wallet_creator_settings_store_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."wallet_reset_log" DROP CONSTRAINT "wallet_reset_log_wallet_creator_settings_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."wallets" DROP CONSTRAINT "wallets_store_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."wallets" DROP CONSTRAINT "wallets_user_id_fkey";

-- AddForeignKey
ALTER TABLE "public"."challenge_templates" ADD CONSTRAINT "challenge_templates_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "public"."challenge_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."events_members" ADD CONSTRAINT "events_members_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."events" ADD CONSTRAINT "events_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."leaderboards" ADD CONSTRAINT "leaderboards_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_identities" ADD CONSTRAINT "lootbox_identities_lootbox_id_fkey" FOREIGN KEY ("lootbox_id") REFERENCES "public"."lootboxes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_items" ADD CONSTRAINT "lootbox_items_lootbox_id_fkey" FOREIGN KEY ("lootbox_id") REFERENCES "public"."lootboxes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_items" ADD CONSTRAINT "lootbox_items_store_product_id_fkey" FOREIGN KEY ("store_product_id") REFERENCES "public"."store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_items" ADD CONSTRAINT "lootbox_items_lootbox_id_lootbox_version_fkey" FOREIGN KEY ("lootbox_id", "lootbox_version") REFERENCES "public"."lootbox_identities"("lootbox_id", "lootbox_version") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_store_product_id_fkey" FOREIGN KEY ("store_product_id") REFERENCES "public"."store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_lootbox_id_lootbox_version_fkey" FOREIGN KEY ("lootbox_id", "lootbox_version") REFERENCES "public"."lootbox_identities"("lootbox_id", "lootbox_version") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootbox_open_histories" ADD CONSTRAINT "lootbox_open_histories_lootbox_id_lootbox_version_store_pr_fkey" FOREIGN KEY ("lootbox_id", "lootbox_version", "store_product_id") REFERENCES "public"."lootbox_items"("lootbox_id", "lootbox_version", "store_product_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."lootboxes" ADD CONSTRAINT "lootboxes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notifications" ADD CONSTRAINT "notifications_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notifications" ADD CONSTRAINT "notifications_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "public"."product-order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notifications" ADD CONSTRAINT "notifications_challenge_progress_id_fkey" FOREIGN KEY ("challenge_progress_id") REFERENCES "public"."user_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."offers_exclusive" ADD CONSTRAINT "offers_exclusive_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."offer_platforms" ADD CONSTRAINT "offer_platforms_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."product-order" ADD CONSTRAINT "product-order_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "public"."store_products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."product-order" ADD CONSTRAINT "product-order_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."raffle_ticket" ADD CONSTRAINT "raffle_ticket_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."staffs" ADD CONSTRAINT "staffs_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."staffs" ADD CONSTRAINT "staffs_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."store_challenges" ADD CONSTRAINT "store_challenges_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."store_products" ADD CONSTRAINT "store_products_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."store_raffles" ADD CONSTRAINT "store_raffles_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."store_raffles" ADD CONSTRAINT "store_raffles_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."store_raffles" ADD CONSTRAINT "store_raffles_prize_id_fkey" FOREIGN KEY ("prize_id") REFERENCES "public"."product-order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."stores" ADD CONSTRAINT "stores_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."subscriptions_referrals" ADD CONSTRAINT "subscriptions_referrals_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "public"."subscriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."subscriptions" ADD CONSTRAINT "subscriptions_subscriber_id_fkey" FOREIGN KEY ("subscriber_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."subscriptions" ADD CONSTRAINT "subscriptions_subscriber_to_id_fkey" FOREIGN KEY ("subscriber_to_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."support_tickets_messages" ADD CONSTRAINT "support_tickets_messages_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "public"."support_tickets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."support_tickets_messages" ADD CONSTRAINT "support_tickets_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."support_tickets" ADD CONSTRAINT "support_tickets_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."support_tickets" ADD CONSTRAINT "support_tickets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."transactions" ADD CONSTRAINT "transactions_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "public"."wallets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."transactions" ADD CONSTRAINT "transactions_user_challenge_progress_id_fkey" FOREIGN KEY ("user_challenge_progress_id") REFERENCES "public"."user_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."users_casino_wagers" ADD CONSTRAINT "users_casino_wagers_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."user_challenges" ADD CONSTRAINT "user_challenges_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."user_challenges" ADD CONSTRAINT "user_challenges_store_challenge_id_fkey" FOREIGN KEY ("store_challenge_id") REFERENCES "public"."store_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."user_challenges" ADD CONSTRAINT "user_challenges_wallet_id_fkey" FOREIGN KEY ("wallet_id") REFERENCES "public"."wallets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."waitlist" ADD CONSTRAINT "waitlist_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."wallet_creator_settings" ADD CONSTRAINT "wallet_creator_settings_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."wallet_reset_log" ADD CONSTRAINT "wallet_reset_log_wallet_creator_settings_id_fkey" FOREIGN KEY ("wallet_creator_settings_id") REFERENCES "public"."wallet_creator_settings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."wallets" ADD CONSTRAINT "wallets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."wallets" ADD CONSTRAINT "wallets_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE CASCADE ON UPDATE CASCADE;
