import { NotificationType } from '../../libs/common/src/prisma/.generated/enums';
import { NotificationUserResponse } from '../notifications/dto/response/notification.user.response';
import { EmailTemplate } from './sendgrid.types';

export interface SendgridEmailPayload<T extends EmailTemplate = EmailTemplate> {
  email: string;
  payload: EmailPayloads[T];
}

export interface EmailPayloads {
  COMING_SOON: Record<string, never>;
  VERIFY_EMAIL: { username: string; url: string };
  FORGOT_PASSWORD: { username: string; url: string };
  TWO_FACTOR_EMAIL_CODE: { username: string; code: number };

  [NotificationType.SYS_NEW_LOGIN]: Pick<NotificationUserResponse, 'user' | 'meta'>;
  [NotificationType.SYS_2FA_ENABLED]: Pick<NotificationUserResponse, 'user' | 'meta'>;
  [NotificationType.SYS_2FA_DISABLED]: Pick<NotificationUserResponse, 'user' | 'meta'>;
  [NotificationType.SYS_PASSWORD_CHANGED]: Pick<NotificationUserResponse, 'user' | 'meta'>;
  [NotificationType.RAFFLE_WON]: Pick<NotificationUserResponse, 'user' | 'meta'>;
  [NotificationType.LEADERBOARD_PLACEMENT]: Pick<NotificationUserResponse, 'user' | 'meta'>;
  [NotificationType.STORE_PURCHASE_CONFIRMED]: Pick<NotificationUserResponse, 'user' | 'meta'>;
  [NotificationType.SUPPORT_TICKET_NEW]: Pick<NotificationUserResponse, 'user' | 'meta'>;
  [NotificationType.SUPPORT_TICKET_ASSIGNED]: Pick<NotificationUserResponse, 'user' | 'meta'>;
  [NotificationType.LIVE_STREAM_STARTED]: Pick<NotificationUserResponse, 'user' | 'meta'>;
  [NotificationType.CREATOR_REF_CANDIDATE_ACCEPTED]: Pick<NotificationUserResponse, 'user' | 'meta'>;
  [NotificationType.CHALLENGE_WAGER_CAN_REWARD]: Pick<NotificationUserResponse, 'user' | 'meta'>;
  [NotificationType.CHALLENGE_CAN_REWARD]: Pick<NotificationUserResponse, 'user' | 'meta'>;
}
