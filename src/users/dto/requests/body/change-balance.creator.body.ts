import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';
import { TransactionType } from '../../../../../libs/common/src/prisma/.generated/client';

export class ChangeBalanceCreatorBody {
  @ApiProperty({ type: 'number', required: true, nullable: false })
  @IsPositive()
  @IsNumber()
  @Type(() => Number)
  public readonly points!: number;

  @ApiProperty({ enum: [TransactionType.DEBIT, TransactionType.CREDIT], required: true, nullable: false })
  @IsEnum(TransactionType)
  @Type(() => String)
  public readonly type!: TransactionType;

  @ApiProperty({ type: 'string', required: true, nullable: false })
  @IsNotEmpty()
  @IsString()
  @Type(() => String)
  public readonly reason!: string;
}
