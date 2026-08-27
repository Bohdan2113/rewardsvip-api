import { RaffleTypes } from '@app/common/prisma/.generated/enums';
import { arrayTransformer } from '@app/common/shared/transformers/array.transformer';
import { booleanTransformer } from '@app/common/shared/transformers/boolean.transformer';
import { nullTransformer } from '@app/common/shared/transformers/null.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Length,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateRaffleCreatorBody {
  @ApiProperty({
    description: 'Unique, human-readable name of the raffle',
    example: 'Summer Giveaway 2025',
  })
  @Length(1, 100)
  @IsString()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({
    description: 'Detailed description of the raffle',
    required: false,
    example: 'Enter to win our top prize by buying raffle tickets!',
  })
  @MaxLength(1000)
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly description?: string;

  @ApiProperty({
    description: 'Cost per entry as a decimal string (up to 2 decimal places)',
    type: 'number',
    example: '2.50',
  })
  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  public readonly entryCost!: number;

  @ApiProperty({
    description: 'Maximum total entries allowed in this raffle',
    example: 1000,
    required: false,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  public readonly maxEntries?: number;

  @ApiProperty({
    description: 'Maximum entries each user can purchase',
    example: 5,
    required: false,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  public readonly maxEntriesPerUser?: number;

  @ApiProperty({
    description: 'Min entries entry level',
    example: 1,
    required: false,
    nullable: true,
  })
  @IsInt()
  @IsPositive()
  @IsOptional()
  @Transform(nullTransformer(Number))
  public readonly minEntriesLevel?: number | null;

  @ApiProperty({
    description: 'How many winners to draw',
    example: 1,
    required: false,
    default: 1,
  })
  @IsInt()
  @Min(1)
  @IsOptional()
  @Type(() => Number)
  public readonly winnersQuantity?: number;

  @ApiProperty({
    description: 'ID of the prize product associated with this raffle',
    example: 42,
  })
  @IsString()
  @Type(() => String)
  public readonly prizeSlug!: string;

  @ApiProperty({
    description: 'Raffle type',
    enum: RaffleTypes,
    example: RaffleTypes.WAGER,
  })
  @IsEnum(RaffleTypes)
  @Type(() => String)
  public readonly type!: RaffleTypes;

  @ApiProperty({ type: 'number', required: false, nullable: true })
  @IsInt()
  @IsPositive()
  @IsOptional()
  @Transform(nullTransformer(Number))
  public readonly additionalGemsEntryCost?: number | null;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly autoRecreate?: boolean;

  @ApiProperty({
    description: 'Whether to hide the prize details until after the draw',
    example: false,
    required: false,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly hidePrize?: boolean;

  @ApiProperty({
    description: 'Date and time when the raffle should start (ISO 8601)',
    type: 'string',
    format: 'date-time',
    required: false,
    example: '2025-08-01T12:00:00Z',
  })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly startAt!: Date;

  @ApiProperty({
    description: 'Date and time when the raffle should end (ISO 8601)',
    type: 'string',
    format: 'date-time',
    example: '2025-08-31T23:59:59Z',
  })
  @IsDate()
  @Type(() => Date)
  public readonly endAt!: Date;

  @ApiProperty({ description: 'Raffle rules', type: 'array', isArray: true, required: false, nullable: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @Type(() => String)
  @Transform(arrayTransformer)
  public readonly rules?: string[];

  @ApiProperty({ type: 'string', format: 'binary', required: true, nullable: false })
  @IsOptional()
  public raffleImage?: Express.Multer.File;
}
