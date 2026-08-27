import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsOptional } from 'class-validator';

export class FindSupportTicketsMetadataCreatorQuery {
  @ApiProperty({ type: 'string', format: 'date-time', isArray: false, required: false, nullable: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly fromDate?: Date;

  @ApiProperty({ type: 'string', format: 'date-time', isArray: false, required: false, nullable: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly toDate?: Date;
}
