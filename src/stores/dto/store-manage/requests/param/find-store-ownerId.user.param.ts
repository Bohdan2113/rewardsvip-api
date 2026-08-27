import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class FindStoreCreatorIdParam {
  @ApiProperty({
    description: 'Creator Id',
    example: 1,
  })
  @IsUUID('all')
  @Type(() => String)
  public readonly creatorId!: string;
}
