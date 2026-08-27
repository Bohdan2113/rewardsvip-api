import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { FileType } from '../../../files.enum';

export class GetFilePublicParams {
  @ApiProperty({ enum: FileType, required: true, nullable: false, description: 'File type' })
  @IsString()
  @IsNotEmpty()
  @IsEnum(FileType)
  @Type(() => String)
  public readonly type!: FileType;

  @ApiProperty({ type: 'string', required: true, nullable: false, description: 'File name with extention' })
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly filename!: `${string}.${string}`;
}
