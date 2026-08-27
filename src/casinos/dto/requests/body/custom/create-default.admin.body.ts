import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Length, Matches, Max, Min } from 'class-validator';
import { CreateProposeCasinoCreatorBody } from '../propose/create-propose-casino.creator.body';

export class CreateDefaultProviderAdminBody extends CreateProposeCasinoCreatorBody {
  @ApiProperty({
    description: 'Platform short code',
    required: false,
    nullable: false,
    example: 'STK',
  })
  @IsString()
  @IsOptional()
  @Type(() => String)
  public readonly shortCode?: string;

  @ApiProperty({ type: 'string', format: 'binary', required: true, nullable: false })
  public providerImage!: Express.Multer.File;

  @ApiProperty({
    description: 'Unique provider name (uppercase, underscores allowed)',
    example: 'NEW_CASINO',
  })
  @Length(1, 100)
  @IsString()
  @Matches(/^[A-Z0-9_]+$/)
  @Type(() => String)
  public readonly provider!: string;

  @ApiProperty({
    type: 'number',
    description: 'Experience coefficient for the provider',
    minimum: 0.01,
    maximum: 5,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0.01)
  @Max(5)
  @Type(() => Number)
  public readonly experienceCoefficient?: number;

  @ApiProperty({
    type: 'number',
    description: 'Wager coefficient for the provider',
    minimum: 0.01,
    maximum: 5,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0.01)
  @Max(5)
  @Type(() => Number)
  public readonly wagerCoefficient?: number;
}
