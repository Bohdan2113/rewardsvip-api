-- DropForeignKey
ALTER TABLE "public"."achievements"
DROP CONSTRAINT "achievements_creator_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."challenge_chains"
DROP CONSTRAINT "challenge_chains_store_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."challenge_settings"
DROP CONSTRAINT "challenge_settings_chain_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."challenge_settings"
DROP CONSTRAINT "challenge_settings_challenge_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."store_challenges"
DROP CONSTRAINT "store_challenges_achievements_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."store_challenges"
DROP CONSTRAINT "store_challenges_store_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."user_achievements"
DROP CONSTRAINT "user_achievements_subscriber_to_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."user_achievements"
DROP CONSTRAINT "user_achievements_user_id_fkey";

-- RenameForeignKey
ALTER TABLE "subscriptions" RENAME CONSTRAINT "subscriptions_subscriber_to_id_fkey" TO "subscriptions_subscribed_to_id_fkey";

-- AddForeignKey
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_achievement_id_fkey" FOREIGN KEY ("achievement_id") REFERENCES "achievements" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_achievements" ADD CONSTRAINT "user_achievements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "achievements" ADD CONSTRAINT "achievements_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_chains" ADD CONSTRAINT "challenge_chains_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_settings" ADD CONSTRAINT "challenge_settings_chain_id_fkey" FOREIGN KEY ("chain_id") REFERENCES "challenge_chains" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "challenge_settings" ADD CONSTRAINT "challenge_settings_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "store_challenges" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_challenges" ADD CONSTRAINT "store_challenges_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "store_challenges" ADD CONSTRAINT "store_challenges_achievements_id_fkey" FOREIGN KEY ("achievements_id") REFERENCES "achievements" ("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "subscriptions_subscriber_id_subscriber_to_id_key"
RENAME TO "subscriptions_subscriber_id_subscribed_to_id_key";

-- RenameIndex
ALTER INDEX "user_achievements_user_id_subscriber_to_id_key"
RENAME TO "user_achievements_achievement_id_user_id_key";
