import { ConfigService } from '@app/common';
import { Storage } from '@google-cloud/storage';
import { HttpService } from '@nestjs/axios';
import { Inject, Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import crypto from 'crypto';
import { DateTime } from 'luxon';
import path from 'path';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import { SIGNED_URL_LIFETIME_SECONDS } from './files.consts';
import { FileType } from './files.enum';
import { FileKey } from './files.type';

@Injectable()
export class FilesService {
  constructor(
    @Inject('GOOGLE_CLOUD_BUCKET_CLIENT')
    private readonly storage: Storage,
    private readonly config: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  private readonly bucket = this.config.get('GOOGLE_CLOUD_STORAGE_BUCKET_NAME');

  private readonly logger = new Logger(FilesService.name);

  public async uploadFile(
    type: FileType,
    file: Express.Multer.File,
    filename: string = crypto.randomUUID(),
  ): Promise<FileKey> {
    const key: FileKey = `${type}/${filename}.${path.extname(file.originalname).substring(1)}`;

    try {
      await this.storage
        .bucket(this.bucket)
        .file(key)
        .save(file.buffer, {
          resumable: false,
          gzip: true,
          contentType: file.mimetype,
          metadata: {
            contentLength: file.size,
            contentType: file.mimetype,
            cacheControl: `public, max-age=${SIGNED_URL_LIFETIME_SECONDS}`,
          },
        });

      return key;
    } catch (error) {
      this.logger.error(error);
      throw new InternalServerErrorException({ code: 'SYSTEM_GCS_ERROR' });
    }
  }

  public async uploadFileViaUrl(type: FileType, url: string, filename: string = crypto.randomUUID()): Promise<FileKey> {
    const key: FileKey = `${type}/${filename}.${path.extname(new URL(url).pathname).substring(1)}`;
    const source = await this.httpService.axiosRef.get<Readable>(url, { responseType: 'stream' });

    const target = this.storage
      .bucket(this.bucket)
      .file(key)
      .createWriteStream({
        resumable: false,
        gzip: true,
        contentType: source.headers['content-type'] ? String(source.headers['content-type']) : undefined,
        metadata: {
          cacheControl: `public, max-age=${SIGNED_URL_LIFETIME_SECONDS}`,
          contentLength: source.headers['content-length'] ? Number(source.headers['content-length']) : undefined,
          contentType: source.headers['content-type'] ? String(source.headers['content-type']) : undefined,
        },
      });

    try {
      await pipeline(source.data, target);
      return key;
    } catch (error) {
      target.destroy();
      source.data.destroy();
      this.logger.error(error);
      throw new InternalServerErrorException({ code: 'SYSTEM_GCS_ERROR' });
    }
  }

  public async deleteFile(key: FileKey): Promise<void> {
    try {
      await this.storage.bucket(this.bucket).file(key).delete();
    } catch (error) {
      this.logger.error(error);
    }
  }

  public async getSignedUrl(key: FileKey): Promise<string> {
    try {
      const [url] = await this.storage
        .bucket(this.bucket)
        .file(key)
        .getSignedUrl({
          version: 'v4',
          action: 'read',
          expires: DateTime.now().plus({ seconds: SIGNED_URL_LIFETIME_SECONDS }).toJSDate(),
        });

      return url;
    } catch (error) {
      this.logger.error(error);
      throw new InternalServerErrorException({ code: 'SYSTEM_GCS_ERROR' });
    }
  }

  public extractFileKey(link: string): FileKey {
    try {
      const parsed = new URL(link);
      const origin = this.config.get('APP_BE_ORIGIN');
      const publicPrefix = '/public/files/';

      if (parsed.origin === origin && parsed.pathname.startsWith(publicPrefix)) {
        const rawValue = parsed.pathname.slice(publicPrefix.length);
        return decodeURIComponent(rawValue) as FileKey;
      }
    } catch {
      return link as FileKey;
    }
    return link as FileKey;
  }
}
