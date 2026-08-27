import { StoreChallengeType } from '@app/common/prisma/.generated/enums';
import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { nullTransformer } from '@app/common/shared/transformers/null.transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsDecimal,
  IsEnum,
  IsHexColor,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  IsUrl,
  Length,
  MaxLength,
} from 'class-validator';

export class CreateChallengeBody {
  @ApiProperty({
    description: 'Template Id',
    example: 1,
    required: true,
  })
  @IsUUID('all')
  @Type(() => String)
  public readonly challengeTemplateId!: string;

  @ApiProperty({
    description: 'Challenge title',
    example: 'Watch Kick stream',
    required: false,
  })
  @Length(1, 100)
  @IsOptional()
  @IsString()
  @Type(() => String)
  public readonly title!: string;

  @ApiProperty({
    description: 'Challenge description',
    example: 'Some description',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Type(() => String)
  public readonly description!: string;

  @ApiProperty({
    description: 'Duration stream watch [ SECONDS ]',
    example: 3600,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public readonly targetDuration?: number;

  @ApiProperty({
    description: 'Amount for deposit, etc.',
    example: '3000',
    type: 'string',
    required: false,
  })
  @IsOptional()
  @IsDecimal()
  @Type(() => Decimal)
  public readonly targetAmount?: Decimal;

  @ApiProperty({
    description: 'Target Level',
    example: 10,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  public readonly targetLevel?: number;

  @ApiProperty({
    type: 'string',
    format: 'uri',
    required: false,
    nullable: true,
    example: 'https://discord.gg/DMdy74hk',
  })
  @IsUrl()
  @IsString()
  @IsOptional()
  @Transform(nullTransformer(String))
  public readonly targetActionUrl?: string | null;

  @ApiProperty({
    description: 'Subscribe target or any',
    example: '193840883441991680',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Type(() => String)
  public readonly target?: string;

  @ApiProperty({
    description: 'Reward in tokens',
    example: '3000',
    type: 'string',
    required: true,
  })
  @MaxLength(15)
  @IsDecimal()
  @Type(() => Decimal)
  public readonly rewardAmount!: Decimal;

  @ApiProperty({
    description: 'Cash Bonus',
    example: '30',
    type: 'number',
    required: false,
    nullable: true,
  })
  @IsPositive()
  @IsNumber()
  @IsOptional()
  @Transform(nullTransformer(Number))
  public readonly cashBonus?: number | null;

  @ApiProperty({
    description: 'Challenge Type',
    example: StoreChallengeType.BOUNTY,
    enum: StoreChallengeType,
    type: 'string',
    required: true,
  })
  @IsEnum(StoreChallengeType)
  @Type(() => String)
  public readonly type!: StoreChallengeType;

  @ApiProperty({
    description: 'Achievement identity',
    example: 1,
    required: false,
  })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly achievementsId!: string;

  @ApiProperty({
    description: 'Color: HEX',
    example: '#FA3C',
    required: false,
  })
  @IsHexColor()
  @IsOptional()
  @Type(() => String)
  public readonly primaryColor!: string;

  @ApiProperty({
    description: 'Color: HEX',
    example: '#FA3C',
    required: false,
  })
  @IsHexColor()
  @IsOptional()
  @Type(() => String)
  public readonly gradientColor!: string;

  @ApiProperty({ type: 'string', format: 'binary', required: true, nullable: false })
  public imgUrl!: Express.Multer.File;
}
