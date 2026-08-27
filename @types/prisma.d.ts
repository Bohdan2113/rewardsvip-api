import { StandardNotificationPayload } from '../src/notifications/notifications.interface';

declare global {
  namespace PrismaJson {
    type NotificationPayload = StandardNotificationPayload[keyof StandardNotificationPayload];
  }
}
