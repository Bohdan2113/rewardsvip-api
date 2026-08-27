import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginatedQuery {
  constructor(page: number, take: number) {
    if (typeof page === 'number' && typeof take === 'number') {
      return Object.assign<typeof this, Pick<typeof this, 'page' | 'take'>>(this, { page, take });
    }
  }

  public get skip() {
    return (this.page - 1) * this.take;
  }

  @ApiProperty({ type: 'integer', required: false, nullable: false, default: 1 })
  @Min(1)
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  public readonly page: number = 1;

  @ApiProperty({ type: 'integer', required: false, nullable: false, default: 100 })
  @Max(100)
  @Min(0)
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  public readonly take: number = 100;
}
