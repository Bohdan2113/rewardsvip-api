import { describe, expect, it, vi } from 'vitest';

import { SendgridMailProcessor } from '../../src/sendgrid/processors/sendgrid.mail.processor';

describe('SendgridMailProcessor', () => {
  it('sends dynamic template data through SendGrid', async () => {
    const send = vi.fn().mockResolvedValue(undefined);
    const configValues: Record<string, string> = {
      SENDGRID_VERIFY_EMAIL_TEMPLATE_ID: 'd-verify-template',
      SENDGRID_FROM_EMAIL: 'no-reply@rewardsvip.com',
      SENDGRID_FROM_NAME: 'RewardsVIP',
    };
    const processor = new SendgridMailProcessor(
      { send } as any,
      { get: vi.fn((key: string) => configValues[key]) } as any,
    );

    await processor.process({
      name: 'VERIFY_EMAIL',
      data: {
        email: 'fred@example.com',
        payload: { username: 'Fred', url: 'https://rewards.example/verify' },
      },
    } as any);

    expect(send).toHaveBeenCalledWith({
      to: 'fred@example.com',
      from: { email: 'no-reply@rewardsvip.com', name: 'RewardsVIP' },
      templateId: 'd-verify-template',
      dynamicTemplateData: { username: 'Fred', url: 'https://rewards.example/verify' },
      categories: ['transactional', 'VERIFY_EMAIL'],
      customArgs: { template: 'VERIFY_EMAIL' },
    });
  });

  it('fails when a template id is missing', async () => {
    const processor = new SendgridMailProcessor({ send: vi.fn() } as any, { get: vi.fn(() => undefined) } as any);

    await expect(
      processor.process({
        name: 'VERIFY_EMAIL',
        data: {
          email: 'fred@example.com',
          payload: { username: 'Fred', url: 'https://rewards.example/verify' },
        },
      } as any),
    ).rejects.toThrow('Missing SendGrid template ID for VERIFY_EMAIL');
  });

  it('fails when a queued template is unsupported', async () => {
    const processor = new SendgridMailProcessor({ send: vi.fn() } as any, { get: vi.fn() } as any);

    await expect(
      processor.process({
        name: 'UNKNOWN_TEMPLATE',
        data: {
          email: 'fred@example.com',
          payload: {},
        },
      } as any),
    ).rejects.toThrow('Unsupported SendGrid template UNKNOWN_TEMPLATE');
  });
});
