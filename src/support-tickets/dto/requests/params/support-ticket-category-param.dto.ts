import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class SupportTicketCategoryIdParam {
  @ApiProperty({
    type: 'string',
    format: 'uuid',
    required: true,
    nullable: false,
    description: 'Category ID',
  })
  @IsUUID('all')
  @Type(() => String)
  public readonly categoryId!: string;
}
