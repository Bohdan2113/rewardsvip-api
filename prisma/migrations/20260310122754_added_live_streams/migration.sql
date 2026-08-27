-- CreateTable
CREATE TABLE "live_streams" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "started_at" TIMESTAMP(3) NOT NULL,
    "ended_at" TIMESTAMP(3),
    "creator_id" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "thumbnail_url" TEXT NOT NULL,
    "is_live" BOOLEAN NOT NULL DEFAULT true,
    "is_mature" BOOLEAN NOT NULL DEFAULT true,
    "viewers_count" INTEGER NOT NULL,
    "subscribers_count" INTEGER NOT NULL,
    "tags" TEXT[],

    CONSTRAINT "live_streams_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "live_streams:created_at:asc_btree" ON "live_streams"("created_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams:created_at:desc_btree" ON "live_streams"("created_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams:updated_at:asc_btree" ON "live_streams"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams:updated_at:desc_btree" ON "live_streams"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams:started_at:asc_btree" ON "live_streams"("started_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams:started_at:desc_btree" ON "live_streams"("started_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams:ended_at:asc_btree" ON "live_streams"("ended_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams:ended_at:desc_btree" ON "live_streams"("ended_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams:creator_id:asc_btree" ON "live_streams"("creator_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams:creator_id:desc_btree" ON "live_streams"("creator_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams:title:asc_btree" ON "live_streams"("title" ASC);

-- CreateIndex
CREATE INDEX "live_streams:title:desc_btree" ON "live_streams"("title" DESC);

-- CreateIndex
CREATE INDEX "live_streams:title:gin" ON "live_streams" USING GIN ("title" gin_trgm_ops);

-- CreateIndex
CREATE INDEX "live_streams:is_live:asc_btree" ON "live_streams"("is_live" ASC);

-- CreateIndex
CREATE INDEX "live_streams:is_live:desc_btree" ON "live_streams"("is_live" DESC);

-- CreateIndex
CREATE INDEX "live_streams:tags:gin" ON "live_streams" USING GIN ("tags" array_ops);

-- AddForeignKey
ALTER TABLE "live_streams" ADD CONSTRAINT "live_streams_creator_id_fkey" FOREIGN KEY ("creator_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
