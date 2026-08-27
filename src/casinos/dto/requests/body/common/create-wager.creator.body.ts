import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDecimal, IsNotEmpty, IsString, Matches } from 'class-validator';
import { Decimal } from '../../../../../../libs/common/src/prisma/.generated/internal/prismaNamespace';

export class CreateWagerCreatorBody {
  @ApiProperty({ type: 'number', required: true, nullable: false })
  @IsDecimal()
  @Type(() => Decimal)
  public readonly wagered!: Decimal;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @Matches(/^[a-zA-Z0-9_]+$/)
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly casinoUsername!: string;
}
