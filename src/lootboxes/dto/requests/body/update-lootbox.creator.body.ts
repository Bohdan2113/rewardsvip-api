import { nullTransformer } from '@app/common/shared/transformers/null.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  ArrayMaxSize,
  ArrayMinSize,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Matches,
  Min,
  ValidateNested,
} from 'class-validator';
import { LootboxMark } from '../../../../../libs/common/src/prisma/.generated/client';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';
import { CreateLootboxItemBody } from './create-lootbox-item.creator.body';

export class UpdateLootboxCreatorBody {
  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @Transform(booleanTransformer)
  public readonly isDeleted?: boolean;

  @ApiProperty({ type: 'string', required: false, nullable: false, example: 'Epic Lootbox' })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly name?: string;

  @ApiProperty({ type: 'string', required: false, nullable: false, example: 'epic-lootbox' })
  @Matches(/^[A-Za-z0-9_-]+$/, { message: 'You can use a-z, 0-9 and underscores' })
  @Length(2, 20)
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly slug?: string;

  @ApiProperty({ enum: LootboxMark, required: false, nullable: false, example: LootboxMark.NEW })
  @IsEnum(LootboxMark)
  @IsOptional()
  @Type(() => String)
  public readonly mark?: LootboxMark;

  @ApiProperty({ type: 'integer', required: false, nullable: false, example: 1000 })
  @Min(0)
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  public readonly lootboxPrice?: number;

  @ApiProperty({ type: () => CreateLootboxItemBody, isArray: true, required: true, nullable: false })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @IsOptional()
  @Type(() => CreateLootboxItemBody)
  @Transform(arrayTransformer)
  public readonly items!: CreateLootboxItemBody[];

  @ApiProperty({ type: 'string', format: 'binary', required: false, nullable: true })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly image?: Express.Multer.File | null;
}
