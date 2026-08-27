import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Global, Module } from '@nestjs/common';
import { days } from '@nestjs/throttler';
import sgMail from '@sendgrid/mail';
import { IS_WORKER } from '../../libs/common/src';
import { ConfigService } from '../../libs/common/src/config';
import { SendgridMailProcessor } from './processors/sendgrid.mail.processor';
import { QueueName } from './sendgrid.enum';
import { SendgridService } from './sendgrid.service';

@Global()
@Module({
  imports: [
    BullModule.registerQueue({
      name: QueueName.SENDGRID_EMAIL_QUEUE,
      defaultJobOptions: {
        attempts: 2,
        backoff: { delay: 10000, type: 'exponential' },
        removeOnFail: { count: 1000, age: days(1) },
        removeOnComplete: { count: 1000, age: days(1) },
      },
    }),
    BullBoardModule.forFeature({
      name: QueueName.SENDGRID_EMAIL_QUEUE,
      adapter: BullMQAdapter,
    }),
  ],
  controllers: [],
  providers: [
    {
      provide: 'SENDGRID_MAIL_CLIENT',
      inject: [ConfigService],
      useFactory: async (config: ConfigService): Promise<typeof sgMail> => {
        sgMail.setApiKey(config.get('SENDGRID_API_KEY'));
        return sgMail;
      },
    },

    SendgridService,
    // Worker-role only; web still enqueues SendGrid email jobs.
    ...(IS_WORKER ? [SendgridMailProcessor] : []),
  ],
  exports: [SendgridService],
})
export class SendgridModule {}
