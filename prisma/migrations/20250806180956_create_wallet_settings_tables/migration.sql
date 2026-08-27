-- CreateEnum
CREATE TYPE "CronTask" AS ENUM ('EVERY_WEEK', 'EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT', 'EVERY_6_MONTHS', 'EVERY_YEAR');

-- CreateTable
CREATE TABLE "wallet_creator_settings" (
    "id" SERIAL NOT NULL,
    "task" "CronTask" NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "store_id" INTEGER NOT NULL,

    CONSTRAINT "wallet_creator_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wallet_reset_log" (
    "id" SERIAL NOT NULL,
    "wallet_count" INTEGER NOT NULL,
    "price" DECIMAL(10,2) NOT NULL DEFAULT 0.0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "wallet_creator_settings_id" INTEGER NOT NULL,

    CONSTRAINT "wallet_reset_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "wallet_creator_settings_store_id_key" ON "wallet_creator_settings"("store_id");

-- CreateIndex
CREATE INDEX "wallet_creator_settings:type:asc_btree" ON "wallet_creator_settings"("task" ASC);

-- CreateIndex
CREATE INDEX "wallet_creator_settings:type:desc_btree" ON "wallet_creator_settings"("task" DESC);

-- CreateIndex
CREATE INDEX "wallet_creator_settings:created_at:asc_btree" ON "wallet_creator_settings"("created_at" ASC);

-- CreateIndex
CREATE INDEX "wallet_creator_settings:created_at:desc_btree" ON "wallet_creator_settings"("created_at" DESC);

-- CreateIndex
CREATE INDEX "wallet_creator_settings:updated_at:asc_btree" ON "wallet_creator_settings"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "wallet_creator_settings:updated_at:desc_btree" ON "wallet_creator_settings"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "wallet_creator_settings:store_id:asc_btree" ON "wallet_creator_settings"("store_id" ASC);

-- CreateIndex
CREATE INDEX "wallet_creator_settings:store_id:desc_btree" ON "wallet_creator_settings"("store_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "wallet_creator_settings_store_id_task_key" ON "wallet_creator_settings"("store_id", "task");

-- CreateIndex
CREATE INDEX "wallet_reset_log:created_at:asc_btree" ON "wallet_reset_log"("created_at" ASC);

-- CreateIndex
CREATE INDEX "wallet_reset_log:created_at:desc_btree" ON "wallet_reset_log"("created_at" DESC);

-- CreateIndex
CREATE INDEX "wallet_reset_log:updated_at:asc_btree" ON "wallet_reset_log"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "wallet_reset_log:updated_at:desc_btree" ON "wallet_reset_log"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "wallet_reset_log:store_id:asc_btree" ON "wallet_reset_log"("wallet_creator_settings_id" ASC);

-- CreateIndex
CREATE INDEX "wallet_reset_log:store_id:desc_btree" ON "wallet_reset_log"("wallet_creator_settings_id" DESC);

-- AddForeignKey
ALTER TABLE "wallet_creator_settings" ADD CONSTRAINT "wallet_creator_settings_store_id_fkey" FOREIGN KEY ("store_id") REFERENCES "stores"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallet_reset_log" ADD CONSTRAINT "wallet_reset_log_wallet_creator_settings_id_fkey" FOREIGN KEY ("wallet_creator_settings_id") REFERENCES "wallet_creator_settings"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
