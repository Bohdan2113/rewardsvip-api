import { ApiProperty } from '@nestjs/swagger';
import { Decimal } from '@prisma/client/runtime/client';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsInt, IsString } from 'class-validator';

@Exclude()
export class MetadataPublicResponse {
  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly creatorsActiveCount!: number;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly membersRewardedCount!: number;

  @ApiProperty({ type: 'integer', required: true, nullable: false })
  @IsInt()
  @Expose()
  @Type(() => Number)
  public readonly challengesCompletedCount!: number;

  @ApiProperty({ type: 'string', format: 'decimal', required: true, nullable: false })
  @IsString()
  @Expose()
  @Type(() => String)
  public readonly challengesEarnsTokens!: Decimal;
}
