import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { SupportTicketPriority, SupportTicketStatus } from '../../../../../libs/common/src/prisma/.generated/client';

export class UpdateSupportTicketCreatorBody {
  @ApiProperty({ enum: SupportTicketStatus, required: false, nullable: false })
  @IsEnum(SupportTicketStatus)
  @IsOptional()
  @Type(() => String)
  public readonly status?: SupportTicketStatus;

  @ApiProperty({ enum: SupportTicketPriority, required: false, nullable: false })
  @IsEnum(SupportTicketPriority)
  @IsOptional()
  @Type(() => String)
  public readonly priority?: SupportTicketPriority;

  @ApiProperty({ type: 'string', format: 'uuid', required: false, nullable: true })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly assignedStaffId?: string | null;

  @ApiProperty({ type: 'string', isArray: true, required: false, nullable: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @Type(() => String)
  public readonly notes?: string[];
}
