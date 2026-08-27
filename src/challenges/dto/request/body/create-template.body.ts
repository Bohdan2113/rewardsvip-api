import { ChallengeType, CheckType, WalletType } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsString, IsUUID, Length } from 'class-validator';

export class CreateTemplateBody {
  @ApiProperty({
    description: 'Challenge template title',
    example: 'Watch Kick stream',
  })
  @Length(1, 100)
  @IsString()
  @Type(() => String)
  public readonly title!: string;

  @ApiProperty({
    description: 'Challenge template description',
    example: 'Some description',
  })
  @IsString()
  @Type(() => String)
  public readonly description!: string;

  @ApiProperty({
    enum: ChallengeType,
    description: 'Challenge template type',
    example: 'TIME_BASED',
  })
  @IsEnum(ChallengeType)
  @Type(() => String)
  public readonly type!: ChallengeType;

  @ApiProperty({
    enum: WalletType,
    description: 'The type of service determines whether they will be available for the streamer or for the platform.',
    example: 'GENERAL',
  })
  @IsEnum(WalletType)
  @Type(() => String)
  public readonly serviceType!: WalletType;

  @ApiProperty({
    type: 'string',
    description: 'Provider Id',
    example: 2,
  })
  @Type(() => String)
  @IsUUID('all')
  public providerId!: string;

  @ApiProperty({
    enum: CheckType,
    description: 'Challenge template type of check',
    example: 'MANUAL',
    default: CheckType.MANUAL,
  })
  @IsEnum(CheckType)
  @Type(() => String)
  checkType!: CheckType;
}
