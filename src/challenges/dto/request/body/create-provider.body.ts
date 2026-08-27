import { CheckType } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsString } from 'class-validator';

export class CreateProviderBody {
  @ApiProperty({
    description: 'Challenge platform',
    example: 'Twitch',
  })
  @IsString()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({
    enum: CheckType,
    description: 'Challenge platform supported types of checks',
    example: '[MANUAL, AUTO]',
    default: [CheckType.MANUAL],
  })
  @IsArray()
  @IsEnum(CheckType, { each: true })
  @Type(() => String)
  public readonly supportedTypesOfChecks!: CheckType[];
}
