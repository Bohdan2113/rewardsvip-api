import { describe, expect, it } from 'vitest';

import { NotificationEmailedType, NotificationType } from '../../libs/common/src/prisma/.generated/enums';

describe('NotificationEmailedType', () => {
  it('preserves the email notification allowlist', () => {
    const emailedTypes = Object.values(NotificationEmailedType);

    expect(emailedTypes).toContain(NotificationEmailedType.SYS_NEW_LOGIN);
    expect(emailedTypes).toContain(NotificationEmailedType.SUPPORT_TICKET_ASSIGNED);
    expect(emailedTypes).toContain(NotificationEmailedType.SUPPORT_TICKET_NEW);
    expect(emailedTypes).not.toContain(NotificationType.STREAM_ONLINE);
  });
});
