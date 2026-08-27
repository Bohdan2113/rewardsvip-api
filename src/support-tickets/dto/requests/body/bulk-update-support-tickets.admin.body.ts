import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { UpdateSupportTicketAdminBody } from './update-support-ticket.admin.body';

export class BulkUpdateSupportTicketsAdminBody extends UpdateSupportTicketAdminBody {
  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: true, nullable: false, minimum: 1 })
  @IsUUID('4', { each: true })
  @Type(() => String)
  public readonly ticketIds!: string[];
}
