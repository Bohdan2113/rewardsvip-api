import { nullTransformer } from '@app/common/shared/transformers/null.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsNumber, IsOptional, Min } from 'class-validator';

export class LeaderboardPrizeCreatorBody {
  @ApiProperty({ type: 'number', required: false, nullable: false })
  @Min(1)
  @IsNumber()
  @Type(() => Number)
  public readonly points!: number;

  @ApiProperty({ type: 'number', required: false, nullable: true })
  @Min(1)
  @IsNumber()
  @IsOptional()
  @Transform(nullTransformer(Number))
  public readonly cash?: number | null;
}
