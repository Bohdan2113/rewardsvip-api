import { InjectQueue } from '@nestjs/bullmq';
import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { minutes } from '@nestjs/throttler';
import { Queue } from 'bullmq';
import crypto from 'crypto';
import { QueueName } from './sendgrid.enum';
import { SendgridEmailPayload } from './sendgrid.interface';
import { EmailTemplate } from './sendgrid.types';

@Injectable()
export class SendgridService {
  constructor(
    @Inject(CACHE_MANAGER)
    private readonly cache: Cache,
    @InjectQueue(QueueName.SENDGRID_EMAIL_QUEUE)
    private readonly emailQueue: Queue<SendgridEmailPayload, void, EmailTemplate>,
  ) {}

  public async sendEmail<T extends EmailTemplate>(template: T, payload: SendgridEmailPayload<T>) {
    const meta = JSON.stringify('meta' in payload.payload ? payload.payload.meta : payload.payload);
    const hash = crypto.createHash('md5').update(template).update(payload.email).update(meta).digest('hex');

    if (!(await this.cache.get(hash))) {
      await this.cache.set(hash, hash, minutes(1));
      await this.emailQueue.add(template, payload);
    }
  }
}
