import { ChatMessageEvent, LivestreamStatusUpdatedEvent } from 'kick-api-types/payloads';

const eventMessageType: ChatMessageEvent['eventType'] = 'chat.message.sent';
const eventLivestream: LivestreamStatusUpdatedEvent['eventType'] = 'livestream.status.updated';

export const KickEventsPayload = (accountId: string) => ({
  broadcaster_user_id: Number(accountId),
  events: [
    {
      name: 'livestream.metadata.updated',
      version: 1,
    },
    {
      name: eventMessageType,
      version: 1,
    },
    {
      name: eventLivestream,
      version: 1,
    },
  ],
  method: 'webhook',
});
