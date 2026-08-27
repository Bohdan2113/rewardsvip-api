import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsUUID, Length } from 'class-validator';

export class UpdateCasinoCategoryAdminBody {
  @ApiProperty({ type: 'string', required: false, nullable: false })
  @Length(1, 100)
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @Type(() => String)
  public readonly name?: string;

  @ApiProperty({ type: 'string', required: false, nullable: false })
  @Length(1, 100)
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  @Type(() => String)
  public readonly slug?: string;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isRecommended?: boolean;

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: false, nullable: false })
  @IsUUID('4', { each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly providerIds?: string[];

  @ApiProperty({ type: 'string', format: 'binary', required: false, nullable: false })
  @IsOptional()
  public readonly image?: Express.Multer.File;
}
