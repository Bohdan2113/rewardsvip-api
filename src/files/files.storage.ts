import { Storage } from '@google-cloud/storage';
import { GCloudStorageCredentials } from './files.type';

export function createGoogleCloudStorageClient(credentialsJson?: string | null): Storage {
  const trimmedCredentials = credentialsJson?.trim();

  if (!trimmedCredentials) {
    return new Storage();
  }

  const credentials = JSON.parse(trimmedCredentials) as GCloudStorageCredentials;

  return new Storage({ credentials, retryOptions: { autoRetry: true, maxRetries: 5 } });
}
