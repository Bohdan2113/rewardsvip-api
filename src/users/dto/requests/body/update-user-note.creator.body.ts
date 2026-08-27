import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateUserNoteCreatorBody {
  @ApiProperty({ type: 'string', isArray: false, required: false, nullable: false })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly note?: string;

  @ApiProperty({ type: 'string', isArray: true, required: false, nullable: false })
  @IsNotEmpty({ each: true })
  @IsString({ each: true })
  @IsOptional()
  @Type(() => String)
  public readonly tags?: string[];
}
