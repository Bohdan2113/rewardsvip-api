import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { IsBoolean } from 'class-validator';

export class CreatorMetadataPublicResponse {
  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly leaderboards!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly challenges!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly raffles!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly events!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly lootboxes!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly wagers!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly products!: boolean;

  @ApiProperty({ type: 'boolean', required: true, nullable: false })
  @IsBoolean()
  @Expose()
  @Type(() => Boolean)
  public readonly offers!: boolean;
}
