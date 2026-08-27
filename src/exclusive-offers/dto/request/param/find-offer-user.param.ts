import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';

export class FindOfferCreatorIdParams {
  @ApiProperty({ example: 1, description: 'Creator identifier' })
  @Type(() => String)
  @IsUUID('all')
  public creatorId!: string;
}
