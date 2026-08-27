import { LiveStreamMessagePublicResponse } from 'src/live-streams/dto/responses/live-stream-message.public.response';
import { LiveStreamPublicResponse } from 'src/live-streams/dto/responses/live-stream.public.response';
import { WebSocketEvent } from 'src/live-streams/live-streams.enum';
import type { LiveAnalyticsSnapshot } from './services/live-analytics.types';

export interface WebSocketsPayloads extends Record<WebSocketEvent, Record<string, any>> {
  [WebSocketEvent.AUTHORIZED]: {};
  [WebSocketEvent.NOT_AUTHORIZED]: {};
  [WebSocketEvent.NEW_CHAT_MESSAGE]: LiveStreamMessagePublicResponse;
  [WebSocketEvent.LIVE_STREAM_UPDATED]: Pick<LiveStreamPublicResponse, 'id' | 'isLive' | 'creatorId' | 'viewersCount'>;
  [WebSocketEvent.STREAM_REBROADCAST_KILLED]: { slug: string; liveStreamId: string };
  [WebSocketEvent.LIVE_STREAM_WATCHPOINTS_UPDATED]: {};
  [WebSocketEvent.LIVE_STREAM_ANALYTICS_UPDATED]: LiveAnalyticsSnapshot;
}
