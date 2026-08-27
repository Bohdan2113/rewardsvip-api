import { LeaderboardPublicResponse } from 'src/leaderboards/dto/responses/leaderboard.public.response';
import { LiveStreamLeaderboardPublicResponse } from 'src/live-streams/dto/responses/live-stream-leaderboard.public.response';
import { TransactionUserResponse } from 'src/transactions/dto/responses/transaction.user.response';
import { SubscriptionReferralUserResponse } from '../casinos/dto/responses/subscription-referral.user.response';
import { NotificationUserResponse } from '../notifications/dto/response/notification.user.response';
import { SystemNotificationPayload } from '../notifications/notifications.interface';
import { SupportTicketMessageUserResponse } from '../support-tickets/dto/responses/support-ticket-message.user.response';
import { SupportTicketUserResponse } from '../support-tickets/dto/responses/support-ticket.user.response';
import { WebSocketEvent } from './websockets.enum';

export interface WebSocketsPayloads extends Record<WebSocketEvent, Record<string, any>> {
  [WebSocketEvent.AUTHORIZED]: {};
  [WebSocketEvent.NOT_AUTHORIZED]: {};
  [WebSocketEvent.INVENTORY_UPDATED]: {};
  [WebSocketEvent.BALANCE_UPDATED]: TransactionUserResponse;
  [WebSocketEvent.NOTIFICATION]: NotificationUserResponse;
  [WebSocketEvent.SYSTEM_NOTIFICATION]: SystemNotificationPayload;
  [WebSocketEvent.SUPPORT_TICKET_CREATED]: SupportTicketUserResponse;
  [WebSocketEvent.SUPPORT_TICKET_MESSAGED]: SupportTicketMessageUserResponse;
  [WebSocketEvent.CASINO_REFFERAL_CREATED]: SubscriptionReferralUserResponse;
  [WebSocketEvent.LEADERBOARD_UPDATED]: Pick<LeaderboardPublicResponse, 'id'>;
  [WebSocketEvent.REFERRAL_APPROVED]: SubscriptionReferralUserResponse;
  [WebSocketEvent.LIVE_STREAM_LEADERBOARD_UPDATED]: Pick<LiveStreamLeaderboardPublicResponse, 'id'>;
}
