import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, Min } from 'class-validator';

export class LiveStreamLeaderboardPrizeCreatorBody {
  @ApiProperty({ type: 'number', required: true, nullable: true })
  @Min(1)
  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  public readonly cash!: number | null;
}
