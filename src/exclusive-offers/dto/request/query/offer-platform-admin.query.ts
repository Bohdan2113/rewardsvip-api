import { PaginatedQuery } from '@app/common/shared/dto/requests/query/paginated.query';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsUUID } from 'class-validator';

export abstract class PlatformFiltersAdminQuery extends PaginatedQuery {
  @ApiProperty({
    example: 1,
    required: false,
  })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly creatorId?: string;
}
