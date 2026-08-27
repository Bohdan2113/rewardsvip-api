import { ExternalAccountClientOptions, JWTInput } from 'google-auth-library';
import { FileType } from './files.enum';

export type FileKey = `${FileType}/${string}.${string}`;
export type GCloudStorageCredentials = JWTInput | ExternalAccountClientOptions;
