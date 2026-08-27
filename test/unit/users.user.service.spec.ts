import { describe, expect, it, vi } from 'vitest';

import { UsersUserService } from '../../src/users/services/users.user.service';

const APP_FE_ORIGIN = 'https://app.rewards.vip';

type UserRecord = {
  id: string;
  email: string | null;
  emailVerified: boolean;
  username: string;
};

const createHarness = (initialUser: UserRecord | null) => {
  // Mutable "database" record for the user under test.
  let current: UserRecord | null = initialUser;

  const userApi = {
    findUnique: vi.fn(async () => (current ? { ...current } : null)),
    // findFirst is only used for uniqueness lookups here; default to no conflict.
    findFirst: vi.fn(async () => null),
    update: vi.fn(async ({ data }: { data: Partial<UserRecord> }) => {
      current = { ...(current as UserRecord), ...data };
      return { ...current };
    }),
  };

  const tx = { user: { update: userApi.update } };

  const prisma = {
    $: {
      user: userApi,
      $transaction: vi.fn((callback: (t: typeof tx) => unknown) => callback(tx)),
    },
  };

  const jwtService = {
    signAsync: vi.fn(async (payload: unknown) => `jwt:${JSON.stringify(payload)}`),
    verifyAsync: vi.fn(),
  };

  const config = {
    isTrustedRequestOrigin: vi.fn(async () => false),
    get: vi.fn((key: string) => (key === 'APP_FE_ORIGIN' ? APP_FE_ORIGIN : undefined)),
  };

  const sendgridService = { sendEmail: vi.fn(async () => undefined) };
  const usersNotificationsService = {
    sendEmailChangedNotification: vi.fn(async () => undefined),
    sendSystemEmailConfirmedNotification: vi.fn(() => undefined),
  };

  const service = new UsersUserService(
    prisma as never,
    jwtService as never,
    {} as never, // filesService
    config as never,
    sendgridService as never,
    {} as never, // challengeService
    usersNotificationsService as never,
    {} as never, // usersCreatorService
  );

  return {
    service,
    prisma,
    userApi,
    jwtService,
    config,
    sendgridService,
    usersNotificationsService,
    getCurrent: () => current,
  };
};

describe('UsersUserService.requestEmailChange', () => {
  it('sets the email immediately and sends a verify link when the user has no email', async () => {
    const h = createHarness({ id: 'u1', email: null, emailVerified: false, username: 'bob' });

    await h.service.requestEmailChange('u1', 'New@Mail.com', 'https://other.example');

    expect(h.userApi.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { email: 'new@mail.com', emailVerified: false } }),
    );
    // No old email -> no "email changed" notification.
    expect(h.usersNotificationsService.sendEmailChangedNotification).not.toHaveBeenCalled();
    expect(h.sendgridService.sendEmail).toHaveBeenCalledWith(
      'VERIFY_EMAIL',
      expect.objectContaining({ email: 'new@mail.com' }),
    );
    expect(h.getCurrent()?.email).toBe('new@mail.com');
  });

  it('switches immediately for an unverified email and sends both verify + changed notification', async () => {
    const h = createHarness({ id: 'u1', email: 'old@mail.com', emailVerified: false, username: 'bob' });
    h.userApi.findFirst.mockResolvedValue(null);

    await h.service.requestEmailChange('u1', 'new@mail.com', APP_FE_ORIGIN);

    expect(h.userApi.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { email: 'new@mail.com', emailVerified: false } }),
    );
    expect(h.usersNotificationsService.sendEmailChangedNotification).toHaveBeenCalledTimes(1);
    expect(h.sendgridService.sendEmail).toHaveBeenCalledWith(
      'VERIFY_EMAIL',
      expect.objectContaining({ email: 'new@mail.com' }),
    );
  });

  it('does NOT switch when the current email is verified and sends an intent link to the OLD email', async () => {
    const h = createHarness({ id: 'u1', email: 'old@mail.com', emailVerified: true, username: 'bob' });
    h.userApi.findFirst.mockResolvedValue(null);

    await h.service.requestEmailChange('u1', 'new@mail.com', APP_FE_ORIGIN);

    // Email must not be updated yet.
    expect(h.userApi.update).not.toHaveBeenCalled();
    expect(h.getCurrent()?.email).toBe('old@mail.com');

    // Intent JWT signed with 15-minute expiry.
    expect(h.jwtService.signAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        purpose: 'verify-email-change-intent',
        id: 'u1',
        oldEmail: 'old@mail.com',
        newEmail: 'new@mail.com',
      }),
      { expiresIn: 15 * 60 },
    );

    // Confirmation link goes to the OLD email.
    expect(h.sendgridService.sendEmail).toHaveBeenCalledWith(
      'VERIFY_EMAIL',
      expect.objectContaining({ email: 'old@mail.com' }),
    );
  });

  it('rejects when the new email already belongs to another user', async () => {
    const h = createHarness({ id: 'u1', email: 'old@mail.com', emailVerified: true, username: 'bob' });
    // Uniqueness lookup finds a different user.
    h.userApi.findFirst.mockResolvedValueOnce({ id: 'u2' } as never);

    await expect(h.service.requestEmailChange('u1', 'taken@mail.com', APP_FE_ORIGIN)).rejects.toMatchObject({
      response: { code: 'USER_EXISTS' },
    });
  });

  it('rejects a no-op change to the same verified email (case-insensitive)', async () => {
    const h = createHarness({ id: 'u1', email: 'same@mail.com', emailVerified: true, username: 'bob' });
    h.userApi.findFirst.mockResolvedValue(null);

    await expect(h.service.requestEmailChange('u1', 'SAME@mail.com', APP_FE_ORIGIN)).rejects.toMatchObject({
      response: { code: 'USER_EXISTS' },
    });
  });

  it('resends verification when the same unverified email is submitted (case-insensitive)', async () => {
    const h = createHarness({ id: 'u1', email: 'same@mail.com', emailVerified: false, username: 'bob' });
    h.userApi.findFirst.mockResolvedValue(null);

    await h.service.requestEmailChange('u1', 'SAME@mail.com', APP_FE_ORIGIN);

    expect(h.userApi.update).not.toHaveBeenCalled();
    expect(h.sendgridService.sendEmail).toHaveBeenCalledWith(
      'VERIFY_EMAIL',
      expect.objectContaining({ email: 'same@mail.com' }),
    );
  });

  it('rejects when the user does not exist', async () => {
    const h = createHarness(null);

    await expect(h.service.requestEmailChange('missing', 'new@mail.com', APP_FE_ORIGIN)).rejects.toMatchObject({
      response: { code: 'USER_NOT_FOUND' },
    });
  });
});

describe('UsersUserService.verifyEmailConfirm (change intent)', () => {
  const intentPayload = {
    purpose: 'verify-email-change-intent' as const,
    id: 'u1',
    oldEmail: 'old@mail.com',
    newEmail: 'new@mail.com',
  };

  it('switches to the new email, marks unverified and sends a verify link to the new email', async () => {
    const h = createHarness({ id: 'u1', email: 'old@mail.com', emailVerified: true, username: 'bob' });
    h.jwtService.verifyAsync.mockResolvedValue(intentPayload);
    h.userApi.findFirst.mockResolvedValue(null);

    await h.service.verifyEmailConfirm({ jwt: 'token' } as never);

    expect(h.userApi.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: { email: 'new@mail.com', emailVerified: false } }),
    );
    expect(h.usersNotificationsService.sendEmailChangedNotification).toHaveBeenCalledTimes(1);
    expect(h.sendgridService.sendEmail).toHaveBeenCalledWith(
      'VERIFY_EMAIL',
      expect.objectContaining({ email: 'new@mail.com' }),
    );
    expect(h.getCurrent()?.email).toBe('new@mail.com');
    expect(h.getCurrent()?.emailVerified).toBe(false);
  });

  it('rejects when the stored email no longer matches the token old email', async () => {
    const h = createHarness({ id: 'u1', email: 'changed@mail.com', emailVerified: true, username: 'bob' });
    h.jwtService.verifyAsync.mockResolvedValue(intentPayload);

    await expect(h.service.verifyEmailConfirm({ jwt: 'token' } as never)).rejects.toMatchObject({
      response: { code: 'USER_EMAIL_VERIFY_LINK_EXPIRED' },
    });
    expect(h.userApi.update).not.toHaveBeenCalled();
  });

  it('rejects when the current email is not set', async () => {
    const h = createHarness({ id: 'u1', email: null, emailVerified: false, username: 'bob' });
    h.jwtService.verifyAsync.mockResolvedValue(intentPayload);

    await expect(h.service.verifyEmailConfirm({ jwt: 'token' } as never)).rejects.toMatchObject({
      response: { code: 'USER_EMAIL_NOT_SET' },
    });
  });

  it('rejects when the current email is not verified', async () => {
    const h = createHarness({ id: 'u1', email: 'old@mail.com', emailVerified: false, username: 'bob' });
    h.jwtService.verifyAsync.mockResolvedValue(intentPayload);

    await expect(h.service.verifyEmailConfirm({ jwt: 'token' } as never)).rejects.toMatchObject({
      response: { code: 'USER_EMAIL_NOT_VERIFIED' },
    });
  });

  it('rejects when the new email has since been occupied by another user', async () => {
    const h = createHarness({ id: 'u1', email: 'old@mail.com', emailVerified: true, username: 'bob' });
    h.jwtService.verifyAsync.mockResolvedValue(intentPayload);
    // Uniqueness lookup now finds a conflicting user.
    h.userApi.findFirst.mockResolvedValueOnce({ id: 'u2' } as never);

    await expect(h.service.verifyEmailConfirm({ jwt: 'token' } as never)).rejects.toMatchObject({
      response: { code: 'USER_EXISTS' },
    });
    expect(h.userApi.update).not.toHaveBeenCalled();
  });
});

describe('UsersUserService.verifyEmailConfirm (verify-email)', () => {
  it('marks the current stored email as verified', async () => {
    const h = createHarness({ id: 'u1', email: 'me@mail.com', emailVerified: false, username: 'bob' });
    h.jwtService.verifyAsync.mockResolvedValue({ purpose: 'verify-email', id: 'u1', email: 'me@mail.com' });
    // confirmVerifyEmail loads the user via findFirst({ id, email }).
    h.userApi.findFirst.mockResolvedValue({ id: 'u1', email: 'me@mail.com', emailVerified: false, username: 'bob' });

    await h.service.verifyEmailConfirm({ jwt: 'token' } as never);

    expect(h.userApi.update).toHaveBeenCalledWith(expect.objectContaining({ data: { emailVerified: true } }));
    expect(h.usersNotificationsService.sendSystemEmailConfirmedNotification).toHaveBeenCalledTimes(1);
  });

  it('rejects an unknown token purpose as an expired link', async () => {
    const h = createHarness({ id: 'u1', email: 'me@mail.com', emailVerified: false, username: 'bob' });
    h.jwtService.verifyAsync.mockResolvedValue({ purpose: 'something-else' });

    await expect(h.service.verifyEmailConfirm({ jwt: 'token' } as never)).rejects.toMatchObject({
      response: { code: 'USER_EMAIL_VERIFY_LINK_EXPIRED' },
    });
  });
});
