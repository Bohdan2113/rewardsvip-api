import { describe, expect, it, vi } from 'vitest';

import { SendgridService } from '../../src/sendgrid/sendgrid.service';

describe('SendgridService', () => {
  it('queues a transactional email once within the duplicate suppression window', async () => {
    const cache = {
      get: vi.fn().mockResolvedValueOnce(undefined).mockResolvedValueOnce('existing-hash'),
      set: vi.fn().mockResolvedValue(undefined),
    };
    const emailQueue = { add: vi.fn().mockResolvedValue(undefined) };
    const service = new SendgridService(cache as any, emailQueue as any);

    const payload = {
      email: 'fred@example.com',
      payload: { username: 'Fred', url: 'https://rewards.example/verify' },
    };

    await service.sendEmail('VERIFY_EMAIL', payload);
    await service.sendEmail('VERIFY_EMAIL', payload);

    expect(cache.get).toHaveBeenCalledTimes(2);
    expect(cache.set).toHaveBeenCalledTimes(1);
    expect(emailQueue.add).toHaveBeenCalledTimes(1);
    expect(emailQueue.add).toHaveBeenCalledWith('VERIFY_EMAIL', payload);
  });
});
