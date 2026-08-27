import { NotificationType, ProviderEnum } from '@app/common/prisma/.generated/enums';
import { Prisma } from '../../libs/common/src/prisma/.generated/client';
import { SystemNotificationActionEnum } from './notifications.enum';

export interface SystemNotificationPayload {
  action: SystemNotificationActionEnum;
  provider: ProviderEnum;
  message?: string;
}

export interface StandardNotificationPayload {
  // A new sign-in from {device} at {date} from {city}, {country}. If this was not you, secure your account.
  [NotificationType.SYS_NEW_LOGIN]: {
    device: string;
    date: string;
    city: string;
    country: string;
    url: string;
  };
  // Your password was changed at {date}. If this was not you, reset it now.
  [NotificationType.SYS_PASSWORD_CHANGED]: {
    date: string;
    url: string;
  };
  // Your email was changed from {oldEmail} to {newEmail}.
  [NotificationType.SYS_EMAIL_CHANGED]: {
    oldEmail: string;
    newEmail: string;
    url: string;
  };
  // Two-factor authentication is now active.
  [NotificationType.SYS_2FA_ENABLED]: {
    date: string;
    url: string;
  };
  // Two-factor authentication was turned off.
  [NotificationType.SYS_2FA_DISABLED]: {
    date: string;
    url: string;
  };
  // {creatorUsername} just went live. Join now and earn tokens from watch quests.
  [NotificationType.STREAM_ONLINE]: {
    creatorUsername: string;
    url: string;
  };
  // {eventName} starts on {dateTime}. RSVP to get reminders.
  [NotificationType.EVENT_NEW]: {
    creatorUsername: string;
    eventName: string;
    startingAt: string;
    minutes: number;
    url: string;
  };
  // {eventName} was updated.
  [NotificationType.EVENT_UPDATED]: {
    eventName: string;
    url: string;
  };
  // Faux user was claimed.
  [NotificationType.FAUX_ACCOUNT_CLAIMED]: {
    url: string;
  };
  // {challengeName} is live in {creatorUsername}’s community.
  [NotificationType.CHALLENGE_NEW]: {
    creatorUsername: string;
    challengeName: string;
    url: string;
  };
  // You completed {challengeName}. Claim your reward.
  [NotificationType.CHALLENGE_COMPLETE]: {
    challengeName: string;
    url: string;
  };
  // {challengeName} was not approved: {reason}.
  [NotificationType.CHALLENGE_DECLINE]: {
    challengeName: string;
    reason: string;
    url: string;
  };
  // Your reward for {challengeName} is ready.
  [NotificationType.CHALLENGE_WAGER_CAN_REWARD]: {
    challengeName: string;
    rewardAmount: string;
    cashBonus: string | null;
    url: string;
  };
  // Your reward for {challengeName} is ready.
  [NotificationType.CHALLENGE_CAN_REWARD]: {
    challengeName: string;
    rewardAmount: string;
    cashBonus: string | null;
    url: string;
  };
  // {creatorUsername} launched {raffleName}. Ends in {hours} hours.
  [NotificationType.RAFFLE_NEW]: {
    creatorUsername: string;
    raffleName: string;
    hours: number;
    url: string;
  };
  // Congrats, you won {prize}. Check claim instructions.
  [NotificationType.RAFFLE_WON]: {
    creatorUsername: string;
    prize: string;
    url: string;
  };
  // Results for {raffleName} are available.
  [NotificationType.RAFFLE_RESULT_POSTED]: {
    raffleName: string;
    url: string;
  };
  // Leaderboard live.
  [NotificationType.LEADERBOARD_NEW]: {
    creatorUsername: string;
    leaderboardName: string;
    url: string;
  };
  // You finished {rank} on {leaderboardName}. Check prizes.
  [NotificationType.LEADERBOARD_PLACEMENT]: {
    rank: number;
    leaderboardName: string;
    url: string;
  };
  // {itemName} is available in {creatorUsername}’s store.
  [NotificationType.STORE_ITEM_AVAILABLE]: {
    itemName: string;
    creatorUsername: string;
    url: string;
  };
  // You redeemed {itemName} in {creatorUsername}’s store.
  [NotificationType.STORE_PURCHASE_CONFIRMED]: {
    itemName: string;
    creatorUsername: string;
    url: string;
  };
  // {creatorUsername} released {caseName}.
  [NotificationType.CASE_NEW]: {
    caseName: string;
    creatorUsername: string;
    url: string;
  };
  // A community accepted your referral. Tracking milestones for payout.
  [NotificationType.CREATOR_REF_CANDIDATE_ACCEPTED]: {
    creatorUsername: string;
    url: string;
  };
  // {creatorUsername} posted a new bonus or promotion.
  [NotificationType.EXCLUSIVE_OFFERS_NEW]: { creatorUsername: string; url: string };
  // Live stream started
  [NotificationType.LIVE_STREAM_STARTED]: { creatorUsername: string; title: string; url: string };
  // New support ticket created
  [NotificationType.SUPPORT_TICKET_NEW]: { title: string; url: string };
  // Support ticket assigned to staff
  [NotificationType.SUPPORT_TICKET_ASSIGNED]: { title: string; url: string };
}

export interface StandardNotificationRelation {
  [NotificationType.SYS_NEW_LOGIN]: {};
  [NotificationType.SYS_PASSWORD_CHANGED]: {};
  [NotificationType.SYS_EMAIL_CHANGED]: {};
  [NotificationType.SYS_2FA_ENABLED]: {};
  [NotificationType.SYS_2FA_DISABLED]: {};
  [NotificationType.FAUX_ACCOUNT_CLAIMED]: {};
  [NotificationType.CREATOR_REF_CANDIDATE_ACCEPTED]: Pick<Prisma.NotificationModel, 'creatorId'>;
  [NotificationType.STREAM_ONLINE]: Pick<Prisma.NotificationModel, 'creatorId'>;
  [NotificationType.EVENT_NEW]: Pick<Prisma.NotificationModel, 'eventId'>;
  [NotificationType.EVENT_UPDATED]: Pick<Prisma.NotificationModel, 'eventId'>;
  [NotificationType.CHALLENGE_NEW]: Pick<Prisma.NotificationModel, 'challengeId'>;
  [NotificationType.CHALLENGE_COMPLETE]: Pick<Prisma.NotificationModel, 'challengeProgressId'>;
  [NotificationType.CHALLENGE_DECLINE]: Pick<Prisma.NotificationModel, 'challengeProgressId'>;
  [NotificationType.CHALLENGE_WAGER_CAN_REWARD]: Pick<Prisma.NotificationModel, 'challengeProgressId'>;
  [NotificationType.CHALLENGE_CAN_REWARD]: Pick<Prisma.NotificationModel, 'challengeProgressId'>;
  [NotificationType.RAFFLE_NEW]: Pick<Prisma.NotificationModel, 'raffleId'>;
  [NotificationType.RAFFLE_WON]: Pick<Prisma.NotificationModel, 'raffleId' | 'storeProductId'>;
  [NotificationType.RAFFLE_RESULT_POSTED]: Pick<Prisma.NotificationModel, 'raffleId'>;
  [NotificationType.LEADERBOARD_NEW]: Pick<Prisma.NotificationModel, 'leaderboardId'>;
  [NotificationType.LEADERBOARD_PLACEMENT]: Pick<Prisma.NotificationModel, 'leaderboardId'>;
  [NotificationType.STORE_ITEM_AVAILABLE]: Pick<Prisma.NotificationModel, 'storeProductId'>;
  [NotificationType.STORE_PURCHASE_CONFIRMED]: Pick<Prisma.NotificationModel, 'storeProductId'>;
  [NotificationType.CASE_NEW]: Pick<Prisma.NotificationModel, 'lootboxId'>;
  [NotificationType.EXCLUSIVE_OFFERS_NEW]: Pick<Prisma.NotificationModel, 'offerExclusiveId'>;
  [NotificationType.LIVE_STREAM_STARTED]: Pick<Prisma.NotificationModel, 'creatorId' | 'liveStreamId'>;
  [NotificationType.SUPPORT_TICKET_NEW]: {};
  [NotificationType.SUPPORT_TICKET_ASSIGNED]: {};
}
