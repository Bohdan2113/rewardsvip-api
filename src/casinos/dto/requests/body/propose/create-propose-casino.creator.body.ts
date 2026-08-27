import { CasinoProviderTypeEnum } from '@app/common/prisma/.generated/enums';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsString, IsUrl, Length } from 'class-validator';

export class CreateProposeCasinoCreatorBody {
  @ApiProperty({
    description: 'Human-readable name of the platform',
    example: 'Stake',
  })
  @Length(1, 100)
  @IsString()
  @Type(() => String)
  public readonly name!: string;

  @ApiProperty({
    description: 'Platform url',
    required: false,
    nullable: false,
    example: 'https://stake.com',
  })
  @IsUrl()
  @IsOptional()
  @Type(() => String)
  public readonly platformUrl?: string;

  @ApiProperty({
    description: 'Platform type',
    enum: CasinoProviderTypeEnum,
    required: false,
    nullable: false,
    example: CasinoProviderTypeEnum.CASINO,
  })
  @IsEnum(CasinoProviderTypeEnum)
  @IsOptional()
  @Type(() => String)
  public readonly type?: CasinoProviderTypeEnum;
}
