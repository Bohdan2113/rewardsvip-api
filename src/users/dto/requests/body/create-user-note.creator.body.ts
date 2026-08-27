import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateUserNoteCreatorBody {
  @ApiProperty({ type: 'string', isArray: false, required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly note!: string;

  @ApiProperty({ type: 'string', isArray: true, required: true, nullable: false })
  @IsNotEmpty({ each: true })
  @IsString({ each: true })
  @Type(() => String)
  public readonly tags!: string[];
}
