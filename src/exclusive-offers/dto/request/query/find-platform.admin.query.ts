import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsUUID } from 'class-validator';
import { FindPlatformCreatorQuery } from './find-platform.creator.query';

export class FindPlatformAdminQuery extends FindPlatformCreatorQuery {
  @ApiProperty({
    example: 1,
    required: false,
  })
  @IsUUID('all')
  @IsOptional()
  @Type(() => String)
  public readonly creatorId?: string;
}
