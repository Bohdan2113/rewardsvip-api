import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Inject, Logger } from '@nestjs/common';
import * as Sentry from '@sentry/nestjs';
import sgMail from '@sendgrid/mail';
import { Job } from 'bullmq';
import { ConfigService } from '../../../libs/common/src/config';
import { SENDGRID_EMAIL_MAPPER } from '../sendgrid.const';
import { QueueName } from '../sendgrid.enum';
import { SendgridEmailPayload } from '../sendgrid.interface';
import { EmailTemplate } from '../sendgrid.types';

@Processor(QueueName.SENDGRID_EMAIL_QUEUE, { concurrency: 10 })
export class SendgridMailProcessor extends WorkerHost {
  constructor(
    @Inject('SENDGRID_MAIL_CLIENT')
    private readonly mailClient: typeof sgMail,
    private readonly config: ConfigService,
  ) {
    super();
  }

  private readonly logger = new Logger(SendgridMailProcessor.name);

  @OnWorkerEvent('failed')
  public async onFailed(job: Job<SendgridEmailPayload, void, EmailTemplate>, error: Error) {
    const sendgridError = error as Error & { response?: { body?: unknown; statusCode?: number } };
    const context = {
      attemptsMade: job.attemptsMade,
      email: job.data.email,
      jobId: job.id,
      sendgridResponse: sendgridError.response?.body,
      sendgridStatusCode: sendgridError.response?.statusCode,
      template: job.name,
    };

    Sentry.captureException(error, { extra: context });
    this.logger.error(
      `SendGrid email ${job.name} job ${job.id} for ${job.data.email} failed: ${error.message}`,
      error.stack,
    );

    if (sendgridError.response?.body || sendgridError.response?.statusCode) {
      this.logger.error(`SendGrid failure context: ${JSON.stringify(context)}`);
    }
  }

  @OnWorkerEvent('completed')
  public async onSuccess(job: Job<SendgridEmailPayload, void, EmailTemplate>) {
    this.logger.log(`SendGrid email ${job.name} job ${job.id} for ${job.data.email} accepted`);
  }

  public async process(job: Job<SendgridEmailPayload, void, EmailTemplate>) {
    const templateConfigKey = SENDGRID_EMAIL_MAPPER[job.name];

    if (!templateConfigKey) {
      throw new Error(`Unsupported SendGrid template ${job.name}`);
    }

    const templateId = this.config.get(templateConfigKey);

    if (!templateId) {
      throw new Error(`Missing SendGrid template ID for ${job.name}`);
    }

    await this.mailClient.send({
      to: job.data.email,
      from: {
        email: this.config.get('SENDGRID_FROM_EMAIL'),
        name: this.config.get('SENDGRID_FROM_NAME'),
      },
      templateId,
      dynamicTemplateData: job.data.payload,
      categories: ['transactional', String(job.name)],
      customArgs: { template: String(job.name) },
    });
  }
}
