import { SENDGRID_EMAIL_MAPPER } from './sendgrid.const';

export type EmailTemplate = keyof typeof SENDGRID_EMAIL_MAPPER;
