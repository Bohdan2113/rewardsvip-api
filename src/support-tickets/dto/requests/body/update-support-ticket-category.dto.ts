import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateSupportTicketCategoryBody {
  @ApiProperty({ type: 'string', required: true })
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly name!: string;
}
