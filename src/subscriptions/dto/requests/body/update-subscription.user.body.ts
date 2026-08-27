import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsPositive } from 'class-validator';

export class UpdateSubscriptionUserBody {
  @ApiProperty({ type: 'integer', required: false, nullable: false })
  @IsPositive()
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  public readonly order?: number;
}
