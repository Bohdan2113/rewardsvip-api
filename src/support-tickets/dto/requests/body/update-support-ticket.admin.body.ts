import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsUUID } from 'class-validator';
import { UpdateSupportTicketCreatorBody } from './update-support-ticket.creator.body';

export class UpdateSupportTicketAdminBody extends UpdateSupportTicketCreatorBody {
  @ApiProperty({ type: 'string', format: 'uuid', required: false, nullable: true })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly assignedAdminId?: string | null;
}
