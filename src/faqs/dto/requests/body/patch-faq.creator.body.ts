import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class PatchFaqCreatorBody {
  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly title?: string;

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly text?: string;

  @ApiProperty({ type: 'integer', required: false, nullable: false })
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  public readonly order?: number;
}
