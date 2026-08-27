-- CreateEnum
CREATE TYPE "public"."ChainChallengesRestartType" AS ENUM ('RESTART_IF_FAILED', 'NO_RESTART');

-- CreateEnum
CREATE TYPE "public"."ChainExecutionQuota" AS ENUM ('CHALLENGE_PER_DAY', 'CHALLENGE_UNLIMITED');

-- CreateEnum
CREATE TYPE "public"."RestartType" AS ENUM ('EVERY_HOUR', 'EVERY_6_HOURS', 'EVERY_12_HOURS', 'EVERY_DAY_AT_MIDNIGHT', 'EVERY_WEEK', 'EVERY_MONTH', 'NOT_REPEATABLE');

-- CreateEnum
CREATE TYPE "public"."StoreChallengeStatus" AS ENUM ('DRAFT', 'ACTIVE');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "public"."ChallengeType" ADD VALUE 'LOGIN';
ALTER TYPE "public"."ChallengeType" ADD VALUE 'LEVEL';
ALTER TYPE "public"."ChallengeType" ADD VALUE 'PROFILE';
ALTER TYPE "public"."ChallengeType" ADD VALUE 'WAGER';

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "public"."ProviderEnum" ADD VALUE 'Stake';
ALTER TYPE "public"."ProviderEnum" ADD VALUE 'Shuffle';

-- AlterEnum
ALTER TYPE "public"."StaffPermission" ADD VALUE 'ACHIEVEMENTS_MENEGEMENT';

-- DropForeignKey
ALTER TABLE "public"."store_challenges" DROP CONSTRAINT "store_challenges_store_id_fkey";

-- AlterTable
ALTER TABLE "public"."store_challenges" ADD COLUMN     "achievements_id" INTEGER,
ADD COLUMN     "is_chain" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "status" "public"."StoreChallengeStatus" NOT NULL DEFAULT 'DRAFT',
ADD COLUMN     "target_level" INTEGER DEFAULT 0;

-- CreateTable
CREATE TABLE "public"."user-achievements" (
    "id" SERIAL NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" INTEGER NOT NULL,
    "subscriber_to_id" INTEGER NOT NULL,

    CONSTRAINT "user-achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."achievements" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "ico" TEXT NOT NULL,
    "creator_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."challenge_chain_challenges" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "chain_id" INTEGER NOT NULL,
    "challenge_id" INTEGER NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "challenge_chain_challenges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."challenge_chains" (
    "id" SERIAL NOT NULL,
    "status" "public"."StoreChallengeStatus" NOT NULL DEFAULT 'DRAFT',
    "type" "public"."WalletType" NOT NULL DEFAULT 'GENERAL',
    "store_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "challenge_chains_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."challenge_settings" (
    "id" SERIAL NOT NULL,
    "chain_execution_quota" "public"."ChainExecutionQuota" NOT NULL DEFAULT 'CHALLENGE_UNLIMITED',
    "chain_type" "public"."ChainChallengesRestartType" NOT NULL DEFAULT 'NO_RESTART',
    "restart_type" "public"."RestartType" NOT NULL,
    "max_claim_count" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "chain_id" INTEGER,
    "challenge_id" INTEGER,

    CONSTRAINT "challenge_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user-achievements:subscriber_id:asc_btree" ON "public"."user-achievements"("user_id" ASC);

-- CreateIndex
CREATE INDEX "user-achievements:subscriber_id:desc_btree" ON "public"."user-achievements"("user_id" DESC);

-- CreateIndex
CREATE INDEX "user-achievements:subscriber_to_id:asc_btree" ON "public"."user-achievements"("subscriber_to_id" ASC);

-- CreateIndex
CREATE INDEX "user-achievements:subscriber_to_id:desc_btree" ON "public"."user-achievements"("subscriber_to_id" DESC);

-- CreateIndex
CREATE INDEX "user-achievements:created_at:asc_btree" ON "public"."user-achievements"("created_at" ASC);

-- CreateIndex
CREATE INDEX "user-achievements:created_at:desc_btree" ON "public"."user-achievements"("created_at" DESC);

-- CreateIndex
CREATE INDEX "user-achievements:updated_at:asc_btree" ON "public"."user-achievements"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "user-achievements:updated_at:desc_btree" ON "public"."user-achievements"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "user-achievements_user_id_subscriber_to_id_key" ON "public"."user-achievements"("user_id", "subscriber_to_id");

-- CreateIndex
CREATE INDEX "achievements:name:asc_btree" ON "public"."achievements"("name" ASC);

-- CreateIndex
CREATE INDEX "achievements:name:desc_btree" ON "public"."achievements"("name" DESC);

-- CreateIndex
CREATE INDEX "achievements:name:gin" ON "public"."achievements" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "achievements:store_id:asc_btree" ON "public"."achievements"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "achievements:store_id:desc_btree" ON "public"."achievements"("creator_id" DESC);

-- CreateIndex
CREATE INDEX "achievements:created_at:asc_btree" ON "public"."achievements"("created_at" ASC);

-- CreateIndex
CREATE INDEX "achievements:created_at:desc_btree" ON "public"."achievements"("created_at" DESC);

-- CreateIndex
CREATE INDEX "achievements:updated_at:asc_btree" ON "public"."achievements"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "achievements:updated_at:desc_btree" ON "public"."achievements"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "challenge_chain_challenges:order:asc_btree" ON "public"."challenge_chain_challenges"("order" ASC);

-- CreateIndex
CREATE INDEX "challenge_chain_challenges:order:desc_btree" ON "public"."challenge_chain_challenges"("order" DESC);

-- CreateIndex
CREATE INDEX "challenge_chain_challenges:chainId:asc_btree" ON "public"."challenge_chain_challenges"("chain_id" ASC);

-- CreateIndex
CREATE INDEX "challenge_chain_challenges:chainId:desc_btree" ON "public"."challenge_chain_challenges"("chain_id" DESC);

-- CreateIndex
CREATE INDEX "challenge_chain_challenges:challengeId:asc_btree" ON "public"."challenge_chain_challenges"("challenge_id" ASC);

-- CreateIndex
CREATE INDEX "challenge_chain_challenges:challengeId:desc_btree" ON "public"."challenge_chain_challenges"("challenge_id" DESC);

-- CreateIndex
CREATE INDEX "challenge_chain_challenges:created_at:asc_btree" ON "public"."challenge_chain_challenges"("created_at" ASC);

-- CreateIndex
CREATE INDEX "challenge_chain_challenges:created_at:desc_btree" ON "public"."challenge_chain_challenges"("created_at" DESC);

-- CreateIndex
CREATE INDEX "challenge_chain_challenges:updated_at:asc_btree" ON "public"."challenge_chain_challenges"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "challenge_chain_challenges:updated_at:desc_btree" ON "public"."challenge_chain_challenges"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "challenge_chain_challenges_chain_id_challenge_id_key" ON "public"."challenge_chain_challenges"("chain_id", "challenge_id");

-- CreateIndex
CREATE INDEX "challenge_chains:type:asc_btree" ON "public"."challenge_chains"("type" ASC);

-- CreateIndex
CREATE INDEX "challenge_chains:type:desc_btree" ON "public"."challenge_chains"("type" DESC);

-- CreateIndex
CREATE INDEX "challenge_chains:storeId:asc_btree" ON "public"."challenge_chains"("store_id" ASC);

-- CreateIndex
CREATE INDEX "challenge_chains:storeId:desc_btree" ON "public"."challenge_chains"("store_id" DESC);

-- CreateIndex
CREATE INDEX "challenge_chains:created_at:asc_btree" ON "public"."challenge_chains"("created_at" ASC);

-- CreateIndex
CREATE INDEX "challenge_chains:created_at:desc_btree" ON "public"."challenge_chains"("created_at" DESC);

-- CreateIndex
CREATE INDEX "challenge_chains:updated_at:asc_btree" ON "public"."challenge_chains"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "challenge_chains:updated_at:desc_btree" ON "public"."challenge_chains"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "challenge_settings_chain_id_key" ON "public"."challenge_settings"("chain_id");

-- CreateIndex
CREATE UNIQUE INDEX "challenge_settings_challenge_id_key" ON "public"."challenge_settings"("challenge_id");

-- CreateIndex
CREATE INDEX "challenge_chain:challengeId:asc_btree" ON "public"."challenge_settings"("challenge_id" ASC);

-- CreateIndex
CREATE INDEX "challenge_chain:challengeId:desc_btree" ON "public"."challenge_settings"("challenge_id" DESC);

-- CreateIndex
CREATE INDEX "challenge_chain:chainId:asc_btree" ON "public"."challenge_settings"("chain_id" ASC);

-- CreateIndex
CREATE INDEX "challenge_chain:chainId:desc_btree" ON "public"."challenge_settings"("chain_id" DESC);

-- CreateIndex
CREATE INDEX "challenge_chain:created_at:asc_btree" ON "public"."challenge_settings"("created_at" ASC);

-- CreateIndex
CREATE INDEX "challenge_chain:created_at:desc_btree" ON "public"."challenge_settings"("created_at" DESC);

-- CreateIndex
CREATE INDEX "challenge_chain:updated_at:asc_btree" ON "public"."challenge_settings"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "challenge_chain:updated_at:desc_btree" ON "public"."challenge_settings"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "store_challenges:achievements_id:asc_btree" ON "public"."store_challenges"("achievements_id" ASC);

-- CreateIndex
CREATE INDEX "store_challenges:achievements_id:desc_btree" ON "public"."store_challenges"("achievements_id" DESC);

-- AddForeignKey
ALTER TABLE "public"."user-achievements" ADD CONSTRAINT "user-achievements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."achievements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."user-achievements" ADD CONSTRAINT "user-achievements_subscriber_to_id_fkey" FOREIGN KEY ("subscriber_to_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."achievements" ADD CONSTRAINT "achievements_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."challenge_chain_challenges" ADD CONSTRAINT "challenge_chain_challenges_chain_id_fkey" FOREIGN KEY ("chain_id") REFERENCES "public"."challenge_chains"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."challenge_chain_challenges" ADD CONSTRAINT "challenge_chain_challenges_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "public"."store_challenges"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."challenge_chains" ADD CONSTRAINT "challenge_chains_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."challenge_settings" ADD CONSTRAINT "challenge_settings_chain_id_fkey" FOREIGN KEY ("chain_id") REFERENCES "public"."challenge_chains"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."challenge_settings" ADD CONSTRAINT "challenge_settings_challenge_id_fkey" FOREIGN KEY ("challenge_id") REFERENCES "public"."store_challenges"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."store_challenges" ADD CONSTRAINT "store_challenges_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "public"."stores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."store_challenges" ADD CONSTRAINT "store_challenges_achievements_id_fkey" FOREIGN KEY ("achievements_id") REFERENCES "public"."achievements"("id") ON DELETE SET NULL ON UPDATE CASCADE;
