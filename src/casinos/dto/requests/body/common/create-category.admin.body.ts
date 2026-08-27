import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, IsUUID, Length } from 'class-validator';

export class CreateCasinoCategoryAdminBody {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Length(1, 100)
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Length(1, 100)
  @IsString()
  @IsNotEmpty()
  @Type(() => String)
  public readonly slug!: string;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isRecommended?: boolean;

  @ApiProperty({ type: 'string', format: 'uuid', isArray: true, required: true, nullable: false })
  @IsUUID('4', { each: true })
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly providerIds!: string[];

  @ApiProperty({ type: 'string', format: 'binary', required: true, nullable: false })
  public readonly image!: Express.Multer.File;
}
