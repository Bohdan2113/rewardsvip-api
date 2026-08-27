import { LiveStreamLeaderboardPeriod, LiveStreamLeaderboardRule } from '@app/common/prisma/.generated/enums';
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

export class CreateLiveStreamLeaderboardCreatorBody {
  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Type(() => Date)
  public readonly startedAt!: Date;

  @ApiProperty({ type: 'string', format: 'date-time', required: true, nullable: false })
  @IsDate()
  @Type(() => Date)
  public readonly endedAt!: Date;

  @ApiProperty({ enum: LiveStreamLeaderboardPeriod, required: true, nullable: false })
  @IsEnum(LiveStreamLeaderboardPeriod)
  @Type(() => String)
  public readonly period!: LiveStreamLeaderboardPeriod;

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

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Transform(booleanTransformer)
  public readonly autoRecreate!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Transform(booleanTransformer)
  public readonly maskUsernames!: boolean;

  @ApiProperty({ enum: LiveStreamLeaderboardRule, isArray: true, required: false, nullable: false })
  @IsArray()
  @IsEnum(LiveStreamLeaderboardRule, { each: true })
  @IsOptional()
  @Type(() => String)
  public readonly rules?: LiveStreamLeaderboardRule[];

  @ApiProperty({ type: () => LiveStreamLeaderboardPrizeCreatorBody, isArray: true, required: true, nullable: false })
  @IsArray()
  @ArrayMinSize(0)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => LiveStreamLeaderboardPrizeCreatorBody)
  public readonly prizes!: LiveStreamLeaderboardPrizeCreatorBody[];
}
