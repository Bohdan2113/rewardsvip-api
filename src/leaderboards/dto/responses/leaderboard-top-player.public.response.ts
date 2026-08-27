import { Decimal } from '@app/common/prisma/.generated/internal/prismaNamespace';
import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsOptional } from 'class-validator';

export class LeaderboardTopPlayerPublicResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @Expose()
  @Type(() => Number)
  public readonly order!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @Expose()
  @Type(() => String)
  public readonly wagered!: Decimal;

  @ApiProperty({ type: 'string', required: true, nullable: true })
  @IsOptional()
  @Expose()
  @Type(() => String)
  public readonly casinoUsername!: string | null;
}
