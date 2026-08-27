-- CreateTable
CREATE TABLE "raffle_faqs" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "title" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "creator_id" INTEGER NOT NULL,

    CONSTRAINT "raffle_faqs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "raffle_faqs:creator_id:asc_btree" ON "raffle_faqs"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "raffle_faqs:created_at:desc_btree" ON "raffle_faqs"("created_at" DESC);

-- CreateIndex
CREATE INDEX "raffle_faqs:updated_at:desc_btree" ON "raffle_faqs"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "raffle_faqs:title:gin" ON "raffle_faqs" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "raffle_faqs:text:gin" ON "raffle_faqs" USING GIN ("text" gin_trgm_ops);

-- AddForeignKey
ALTER TABLE "raffle_faqs" ADD CONSTRAINT "raffle_faqs_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
