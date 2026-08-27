-- CreateTable
CREATE TABLE "public"."raffle_settings" (
    "id" SERIAL NOT NULL,
    "wager_target" DECIMAL(65,30) NOT NULL,
    "raffle_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "raffle_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "raffle_settings_raffle_id_key" ON "public"."raffle_settings"("raffle_id");

-- CreateIndex
CREATE INDEX "raffle_settings:created_at:asc_btree" ON "public"."raffle_settings"("created_at" ASC);

-- CreateIndex
CREATE INDEX "raffle_settings:created_at:desc_btree" ON "public"."raffle_settings"("created_at" DESC);

-- CreateIndex
CREATE INDEX "raffle_settings:updated_at:asc_btree" ON "public"."raffle_settings"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "raffle_settings:updated_at:desc_btree" ON "public"."raffle_settings"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "raffle_settings_id_raffle_id_key" ON "public"."raffle_settings"("id", "raffle_id");

-- AddForeignKey
ALTER TABLE "public"."raffle_settings" ADD CONSTRAINT "raffle_settings_raffle_id_fkey" FOREIGN KEY ("raffle_id") REFERENCES "public"."store_raffles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
