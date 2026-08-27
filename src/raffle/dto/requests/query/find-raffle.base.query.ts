import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

export abstract class BaseFindRaffleQuery extends PaginatedQuery {
  @ApiProperty({
    description: 'Search by product name',
    required: false,
    example: 'Widget',
  })
  @IsOptional()
  @IsString()
  @Type(() => String)
  public readonly search?: string;
}
