import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsInt, IsOptional, Max, Min } from 'class-validator';
import { DateTime } from 'luxon';

export class CursorQuery {
  @ApiProperty({ type: 'string', format: 'datetime', required: false, nullable: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly fromDate: Date = DateTime.now().toJSDate();

  @ApiProperty({ type: 'integer', required: false, nullable: false, default: 100 })
  @Max(100)
  @Min(0)
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  public readonly take: number = 100;
}
