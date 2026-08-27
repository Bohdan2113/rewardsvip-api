import { PrismaService } from '@app/common/prisma/prisma.service';
import { Prisma } from '../../../../libs/common/src/prisma/.generated/client';
import { SupportTicketCategoryCreatorResponse } from './support-ticket-category.creator.response';

export class SupportTicketCategoryAdminResponse extends SupportTicketCategoryCreatorResponse {
  static prismaSelect() {
    return {
      ...SupportTicketCategoryCreatorResponse.prismaSelect(),
    } satisfies Prisma.Args<PrismaService['$']['supportTicketCategory'], 'findUnique'>['select'];
  }
}
