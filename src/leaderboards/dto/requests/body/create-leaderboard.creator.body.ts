import { LeaderboardPeriod } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';
import { LeaderboardPrizeCreatorBody } from './leaderboard-prize.creator.body';

export class CreateLeaderboardCreatorBody {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ enum: LeaderboardPeriod, isArray: false, required: true, nullable: false })
  @IsEnum(LeaderboardPeriod)
  @Type(() => String)
  public readonly period!: LeaderboardPeriod;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Type(() => Date)
  public readonly startedAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Type(() => Date)
  public readonly endedAt!: Date;

  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly providerId!: string;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Transform(booleanTransformer)
  public readonly autoRecreate!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Transform(booleanTransformer)
  public readonly maskUsernames!: boolean;

  @ApiProperty({ description: 'Leaderboard rules', type: 'array', isArray: true, required: false, nullable: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @Type(() => String)
  public readonly rules?: string[];

  @ApiProperty({ type: () => LeaderboardPrizeCreatorBody, isArray: true, required: true, nullable: false })
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => LeaderboardPrizeCreatorBody)
  public readonly prizes!: LeaderboardPrizeCreatorBody[];
}
