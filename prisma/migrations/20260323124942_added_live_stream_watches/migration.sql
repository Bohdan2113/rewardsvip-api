-- CreateTable
CREATE TABLE "live_streams_watches" (
    "id" SERIAL NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "live_stream_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "duration" INTEGER NOT NULL DEFAULT 1,
    "date" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "live_streams_watches_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "live_streams_watches:created_at:asc_btree" ON "live_streams_watches"("created_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_watches:created_at:desc_btree" ON "live_streams_watches"("created_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_watches:updated_at:asc_btree" ON "live_streams_watches"("updated_at" ASC);

-- CreateIndex
CREATE INDEX "live_streams_watches:updated_at:desc_btree" ON "live_streams_watches"("updated_at" DESC);

-- CreateIndex
CREATE INDEX "live_streams_watches:live_stream_id:asc_btree" ON "live_streams_watches"("live_stream_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_watches:live_stream_id:desc_btree" ON "live_streams_watches"("live_stream_id" DESC);

-- CreateIndex
CREATE INDEX "live_streams_watches:user_id:asc_btree" ON "live_streams_watches"("user_id" ASC);

-- CreateIndex
CREATE INDEX "live_streams_watches:user_id:desc_btree" ON "live_streams_watches"("user_id" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "live_streams_watches_live_stream_id_user_id_date_key" ON "live_streams_watches"("live_stream_id", "user_id", "date");

-- AddForeignKey
ALTER TABLE "live_streams_watches" ADD CONSTRAINT "live_streams_watches_live_stream_id_fkey" FOREIGN KEY ("live_stream_id") REFERENCES "live_streams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "live_streams_watches" ADD CONSTRAINT "live_streams_watches_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
