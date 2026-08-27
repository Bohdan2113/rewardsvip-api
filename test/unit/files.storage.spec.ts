import { Storage } from '@google-cloud/storage';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createGoogleCloudStorageClient } from '../../src/files/files.storage';

vi.mock('@google-cloud/storage', () => ({
  Storage: vi.fn(function Storage(this: unknown, options?: unknown) {
    return { options };
  }),
}));

const StorageMock = vi.mocked(Storage);

describe('createGoogleCloudStorageClient', () => {
  beforeEach(() => {
    StorageMock.mockClear();
  });

  it('uses application default credentials when no JSON key is configured', () => {
    createGoogleCloudStorageClient(undefined);
    createGoogleCloudStorageClient('');
    createGoogleCloudStorageClient('   ');

    expect(StorageMock).toHaveBeenCalledTimes(3);
    expect(StorageMock).toHaveBeenNthCalledWith(1);
    expect(StorageMock).toHaveBeenNthCalledWith(2);
    expect(StorageMock).toHaveBeenNthCalledWith(3);
  });

  it('preserves explicit JSON credentials for local rollback paths', () => {
    const credentials = { client_email: 'storage@example.iam.gserviceaccount.com', private_key: 'private-key' };

    createGoogleCloudStorageClient(JSON.stringify(credentials));

    expect(StorageMock).toHaveBeenCalledTimes(1);
    expect(StorageMock).toHaveBeenCalledWith({ credentials, retryOptions: { autoRetry: true, maxRetries: 5 } });
  });
});
