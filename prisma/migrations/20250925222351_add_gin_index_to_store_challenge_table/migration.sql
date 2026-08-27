-- CreateIndex
CREATE INDEX "store_challenges:title:gin" ON "public"."store_challenges" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "store_challenges:description:gin" ON "public"."store_challenges" USING GIN ("description" gin_trgm_ops);
