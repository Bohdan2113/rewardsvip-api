import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsUUID } from 'class-validator';
import { PushWagersCreatorBody } from './push-wagers.creator.body';

export class PushWagersAdminBody extends PushWagersCreatorBody {
  @ApiProperty({ type: 'string', format: 'uuid', required: true, nullable: false })
  @IsUUID('all')
  @Type(() => String)
  public readonly creatorId!: string;
}
