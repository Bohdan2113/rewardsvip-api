import { LeaderboardPeriod, LeaderboardStatus } from '@app/common/prisma/.generated/client';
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
  ValidateNested,
} from 'class-validator';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';
import { LeaderboardPrizeCreatorBody } from './leaderboard-prize.creator.body';

export class UpdateLeaderboardCreatorBody {
  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly name?: string;

  @ApiProperty({ enum: LeaderboardPeriod, isArray: false, required: false, nullable: false })
  @IsEnum(LeaderboardPeriod)
  @IsOptional()
  @Type(() => String)
  public readonly period?: LeaderboardPeriod;

  @ApiProperty({ enum: LeaderboardStatus, isArray: false, required: false, nullable: false })
  @IsEnum(LeaderboardStatus)
  @IsOptional()
  @Type(() => String)
  public readonly status?: LeaderboardStatus;

  @ApiProperty({ type: 'string', format: 'date-time', required: false, nullable: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly startedAt?: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: false, nullable: false })
  @IsDate()
  @IsOptional()
  @Type(() => Date)
  public readonly endedAt?: Date;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly autoRecreate?: boolean;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly maskUsernames?: boolean;

  @ApiProperty({ description: 'Leaderboard rules', type: 'array', isArray: true, required: false, nullable: false })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @Type(() => String)
  public readonly rules?: string[];

  @ApiProperty({ type: () => LeaderboardPrizeCreatorBody, isArray: true, required: false, nullable: false })
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @IsOptional()
  @Type(() => LeaderboardPrizeCreatorBody)
  public readonly prizes?: LeaderboardPrizeCreatorBody[];
}
