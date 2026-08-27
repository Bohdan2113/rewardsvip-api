import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';
import { Job } from 'bullmq';
import { QueueChatsTask, QueueName } from 'src/live-streams/live-streams.enum';
import { TwitchWebSocketMessagePayload } from 'src/live-streams/live-streams.type';
import { ChatsTwitchService } from 'src/live-streams/services/twitch/chats.twitch.service';

// Bounded well under the shared pg pool (DATABASE_POOL_SIZE) so a chat-message
// burst can't monopolise pool connections and starve the rest of the app
// (2026-06-19 pool-starvation incident: 1000 concurrency vs a 50-conn pool).
@Processor(QueueName.LIVE_STREAMS_CHATS_TWITCH_QUEUE, { concurrency: 25 })
export class ChatsTwitchProcessor extends WorkerHost {
  constructor(private readonly chatsTwitchService: ChatsTwitchService) {
    super();
  }

  private readonly logger = new Logger(ChatsTwitchProcessor.name);

  @OnWorkerEvent('error')
  public async onError(job: Job<TwitchWebSocketMessagePayload, void, QueueChatsTask>, error: Error) {
    this.logger.error(`Job ${job.name} error`, job.data, error);
  }

  @OnWorkerEvent('failed')
  public async onFailed(job: Job<TwitchWebSocketMessagePayload, void, QueueChatsTask>, error: Error) {
    Sentry.captureException(error, { data: job.data });
    this.logger.error(`Job ${job.name} failed`, job.data, error);
  }

  public async process(job: Job<TwitchWebSocketMessagePayload, void, QueueChatsTask>) {
    switch (job.name) {
      case QueueChatsTask.PROCESS_CHAT_MESSAGE: {
        return await this.chatsTwitchService.processMessage(job.data);
      }
    }
  }
}
