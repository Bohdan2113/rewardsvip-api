import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsString } from 'class-validator';

export abstract class BaseFindPlatformQuery extends PaginatedQuery {
  @ApiProperty({
    description: 'Search by platform name',
    required: false,
    example: 'Stake',
  })
  @IsOptional()
  @IsString()
  @Type(() => String)
  public readonly search?: string;
}
