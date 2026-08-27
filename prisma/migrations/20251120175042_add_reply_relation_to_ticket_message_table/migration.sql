-- CreateIndex
CREATE INDEX "support_tickets_messages:replied_message_id:asc_btree" ON "support_tickets_messages"("replied_message_id" ASC);

-- CreateIndex
CREATE INDEX "support_tickets_messages:replied_message_id:desc_btree" ON "support_tickets_messages"("replied_message_id" DESC);

-- AddForeignKey
ALTER TABLE "support_tickets_messages" ADD CONSTRAINT "support_tickets_messages_replied_message_id_fkey" FOREIGN KEY ("replied_message_id") REFERENCES "support_tickets_messages"("id") ON DELETE SET NULL ON UPDATE CASCADE;
