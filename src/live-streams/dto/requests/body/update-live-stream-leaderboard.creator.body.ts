import {
  LiveStreamLeaderboardPeriod,
  LiveStreamLeaderboardRule,
  LiveStreamLeaderboardStatus,
} from '@app/common/prisma/.generated/enums';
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
import { LiveStreamLeaderboardPrizeCreatorBody } from 'src/live-streams/dto/requests/body/live-stream-leaderboard-prize.creator.body';
import { booleanTransformer } from '../../../../../libs/common/src/shared/transformers/boolean.transformer';

export class UpdateLiveStreamLeaderboardCreatorBody {
  @ApiProperty({ type: 'string', required: false, nullable: false })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly name?: string;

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

  @ApiProperty({ enum: LiveStreamLeaderboardPeriod, required: false, nullable: false })
  @IsEnum(LiveStreamLeaderboardPeriod)
  @IsOptional()
  @Type(() => String)
  public readonly period?: LiveStreamLeaderboardPeriod;

  @ApiProperty({ enum: LiveStreamLeaderboardStatus, isArray: false, required: false, nullable: false })
  @IsEnum(LiveStreamLeaderboardStatus)
  @IsOptional()
  @Type(() => String)
  public readonly status?: LiveStreamLeaderboardStatus;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isPaused?: boolean;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly isPrimary?: boolean;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly maskUsernames?: boolean;

  @ApiProperty({ type: 'boolean', required: false, nullable: false })
  @IsBoolean()
  @IsOptional()
  @Transform(booleanTransformer)
  public readonly autoRecreate?: boolean;

  @ApiProperty({ enum: LiveStreamLeaderboardRule, isArray: true, required: false, nullable: false })
  @IsArray()
  @IsEnum(LiveStreamLeaderboardRule, { each: true })
  @IsOptional()
  @Type(() => String)
  public readonly rules?: LiveStreamLeaderboardRule[];

  @ApiProperty({ type: () => LiveStreamLeaderboardPrizeCreatorBody, isArray: true, required: false, nullable: false })
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @IsOptional()
  @Type(() => LiveStreamLeaderboardPrizeCreatorBody)
  public readonly prizes?: LiveStreamLeaderboardPrizeCreatorBody[];
}
