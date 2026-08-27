-- CreateTable
CREATE TABLE "public"."challenge_meta" (
    "id" SERIAL NOT NULL,
    "last_complete" TIMESTAMP(3) NOT NULL,
    "chain_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "challenge_meta_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "challenge_meta:created_at:asc_btree" ON "public"."challenge_meta"("created_at" ASC);

-- CreateIndex
CREATE INDEX "challenge_meta:created_at:desc_btree" ON "public"."challenge_meta"("created_at" DESC);

-- CreateIndex
CREATE INDEX "challenge_meta:updated_at:asc_btree" ON "public"."challenge_meta"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "challenge_meta:updated_at:desc_btree" ON "public"."challenge_meta"("updated_at" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "challenge_meta_chain_id_user_id_key" ON "public"."challenge_meta"("chain_id", "user_id");

-- AddForeignKey
ALTER TABLE "public"."challenge_meta" ADD CONSTRAINT "challenge_meta_chain_id_fkey" FOREIGN KEY ("chain_id") REFERENCES "public"."challenge_chains"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."challenge_meta" ADD CONSTRAINT "challenge_meta_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
