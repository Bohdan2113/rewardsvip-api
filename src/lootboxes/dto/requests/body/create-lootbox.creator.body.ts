import { nullTransformer } from '@app/common/shared/transformers/null.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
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
import { LootboxMark } from '../../../../../libs/common/src/prisma/.generated/enums';
import { arrayTransformer } from '../../../../../libs/common/src/shared/transformers/array.transformer';
import { CreateLootboxItemBody } from './create-lootbox-item.creator.body';

export class CreateLootboxCreatorBody {
  @ApiProperty({ type: 'string', required: true, nullable: false, example: 'Epic Lootbox' })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ type: 'string', required: true, nullable: false, example: 'epic-lootbox' })
  @Matches(/^[A-Za-z0-9_-]+$/, { message: 'You can use a-z, 0-9 and underscores' })
  @Length(2, 20)
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly slug!: string;

  @ApiProperty({ enum: LootboxMark, required: true, nullable: false, example: LootboxMark.NEW })
  @IsEnum(LootboxMark)
  @Type(() => String)
  public readonly mark!: LootboxMark;

  @ApiProperty({ type: 'integer', required: true, nullable: false, example: 1000 })
  @Min(0)
  @IsInt()
  @Type(() => Number)
  public readonly lootboxPrice!: number;

  @ApiProperty({ type: () => CreateLootboxItemBody, isArray: true, required: true, nullable: false })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => CreateLootboxItemBody)
  @Transform(arrayTransformer)
  public readonly items!: CreateLootboxItemBody[];

  @ApiProperty({ type: 'string', format: 'binary', required: false, nullable: true })
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly image?: Express.Multer.File | null;
}
